// Motor abstraction over the official DFRobot extension (namespace `motor`).
// All motor output in this extension goes through this file.

namespace salamCore {
    /** A sign change larger than this (in % points) passes through zero first. */
    const REVERSAL_LIMIT = 100
    const PWM_MAX = 255

    export function clamp(v: number, lo: number, hi: number): number {
        return v < lo ? lo : (v > hi ? hi : v)
    }

    /** Signed percent to the 0..255 speed that motor.MotorRun expects. */
    export function percentToPwm(percent: number): number {
        return Math.round(Math.abs(clamp(percent, -100, 100)) * PWM_MAX / 100)
    }

    /** Lift small non-zero commands over the motor dead band. */
    export function applyMinimum(percent: number, min: number): number {
        const a = Math.abs(percent)
        if (min <= 0 || a >= min) return percent
        if (a < min / 2) return 0
        return percent > 0 ? min : -min
    }

    /**
     * Next output on the way from `last` to `target`.
     * Slowing down is immediate; speeding up is limited to maxDelta (0 = unlimited).
     */
    export function limitStep(last: number, target: number, maxDelta: number): number {
        const signChange = last * target < 0
        if (signChange && Math.abs(target - last) > REVERSAL_LIMIT) return 0
        if (maxDelta <= 0) return target
        if (!signChange && Math.abs(target) <= Math.abs(last)) return target
        const from = signChange ? 0 : last
        return from + clamp(target - from, -maxDelta, maxDelta)
    }

    /** Keep the steering difference when one wheel would exceed 100%. */
    export function mix(base: number, correction: number, allowReverse: boolean): number[] {
        let l = base - correction
        let r = base + correction
        const over = Math.max(l, r) - 100
        if (over > 0) {
            l -= over
            r -= over
        }
        const lo = allowReverse ? -100 : 0
        return [clamp(l, lo, 100), clamp(r, lo, 100)]
    }

    export class Wheel {
        port: number
        direction: number
        /** Last commanded percent, before trim. */
        percent: number
        /** Last signed PWM sent; -999 = unknown, forces a write. */
        private sent: number

        constructor(port: number) {
            this.port = port
            this.direction = 1
            this.percent = 0
            this.sent = -999
        }

        write(percent: number, scale: number) {
            this.percent = percent
            const pwm = percentToPwm(percent * scale)
            const signed = (percent < 0 ? -pwm : pwm) * this.direction
            if (signed == this.sent) return
            this.sent = signed
            if (signed == 0) motor.motorStop(this.port)
            else motor.MotorRun(this.port, signed > 0 ? motor.Dir.CW : motor.Dir.CCW, pwm)
        }

        /** Always written, even when the cache says the wheel is stopped. */
        stop() {
            this.percent = 0
            this.sent = 0
            motor.motorStop(this.port)
        }
    }

    export const leftWheel = new Wheel(1)
    export const rightWheel = new Wheel(2)
    /** Positive trim slows the left wheel, negative trim slows the right wheel. */
    export let trim = 0
    /** Percent per second; 0 = off. */
    export let accelLimit = 0
    export let minSpeed = 0

    // Motor ownership. Every new command gets a new token; a running
    // navigation stops as soon as it no longer holds the current one.
    export let owner = 0
    export let navActive = false
    export let emergency = false

    export let wheelDiameterMm = 43
    /** Estimated wheel speed at 100%. 300 RPM at 6 V is about 250 RPM at 5 V. */
    export let maxRpm = 250

    export function setWheel(diameterMm: number, rpm: number) {
        wheelDiameterMm = clamp(diameterMm, 10, 200)
        maxRpm = clamp(rpm, 10, 2000)
    }

    /** Open-loop estimate only: there are no encoders. */
    export function distanceToMs(mm: number, percent: number): number {
        const mmPerSec = Math.PI * wheelDiameterMm * maxRpm / 60 * Math.abs(percent) / 100
        return mmPerSec > 0 ? Math.round(Math.abs(mm) * 1000 / mmPerSec) : 0
    }

    export function setTrim(v: number) { trim = clamp(v, -30, 30) }
    export function setAccelLimit(v: number) { accelLimit = Math.max(0, v) }
    export function setMinSpeed(v: number) { minSpeed = clamp(v, 0, 50) }

    export function setPorts(left: number, right: number) {
        stopNow()
        if (left == right) return
        leftWheel.port = left
        rightWheel.port = right
        stopNow()
    }

    export function setDirection(side: number, direction: number) {
        stopNow()
        const w = side == 0 ? leftWheel : rightWheel
        w.direction = direction < 0 ? -1 : 1
    }

    /** Send one update. Returns true once both wheels are at their targets. */
    export function writeDrive(left: number, right: number, dtMs: number): boolean {
        if (emergency) return true
        const l = applyMinimum(clamp(left, -100, 100), minSpeed)
        const r = applyMinimum(clamp(right, -100, 100), minSpeed)
        const maxDelta = accelLimit > 0 ? Math.max(1, accelLimit * clamp(dtMs, 1, 50) / 1000) : 0
        const nl = limitStep(leftWheel.percent, l, maxDelta)
        const nr = limitStep(rightWheel.percent, r, maxDelta)
        leftWheel.write(nl, 1 - Math.max(0, trim) / 100)
        rightWheel.write(nr, 1 - Math.max(0, -trim) / 100)
        return nl == l && nr == r
    }

    function stopNow() {
        leftWheel.stop()
        rightWheel.stop()
    }

    /** Take the motors from whatever is running, and stop them. */
    export function stopMotors() {
        owner++
        navActive = false
        stopNow()
    }

    export function emergencyStop() {
        emergency = true
        stopMotors()
    }

    export function clearEmergency() {
        emergency = false
    }

    /** Direct drive command: takes over from any running navigation. */
    export function drive(left: number, right: number) {
        if (emergency) return
        owner++
        navActive = false
        const token = owner
        while (!writeDrive(left, right, 10)) {
            basic.pause(10)
            if (owner != token) return
        }
    }

    /** Start a blocking movement. Returns 0 when the robot is emergency-stopped. */
    export function beginNav(): number {
        if (emergency) return 0
        owner++
        navActive = true
        return owner
    }

    export function ownsNav(token: number): boolean {
        return !emergency && token != 0 && owner == token
    }

    /** Finish a blocking movement that still owns the motors. */
    export function endNav(token: number, keepRolling: boolean) {
        if (!ownsNav(token)) return
        navActive = false
        if (!keepRolling) {
            stopNow()
            return
        }
        // Rolling with nobody steering is only allowed briefly.
        control.inBackground(function () {
            basic.pause(250)
            if (owner == token) stopMotors()
        })
    }

    export function driveFor(left: number, right: number, ms: number) {
        const token = beginNav()
        const start = input.runningTime()
        while (ownsNav(token) && input.runningTime() - start < ms) {
            writeDrive(left, right, 10)
            basic.pause(clamp(ms - (input.runningTime() - start), 1, 10))
        }
        endNav(token, false)
    }
}
