// Analog reflectance sensors. The micro:bit ADC returns 0..1023.

namespace salamCore {
    export let leftPin: AnalogPin = AnalogPin.P0
    export let rightPin: AnalogPin = AnalogPin.P2
    /** Normalized value above this counts as black. */
    export let blackThreshold = 500
    /** 0 = no filter; otherwise the weight in % of the previous value. */
    export let filterPercent = 0

    // Latest sample pair, refreshed by sample().
    export let rawLeft = 0
    export let rawRight = 0
    export let normLeft = 0
    export let normRight = 0
    let primed = false

    export function setPins(left: AnalogPin, right: AnalogPin) {
        leftPin = left
        rightPin = right
        primed = false
    }

    export function setThreshold(v: number) { blackThreshold = clamp(v, 50, 950) }

    export function setFilter(v: number) {
        filterPercent = clamp(v, 0, 90)
        primed = false
    }

    export function readPin(side: number): number {
        return pins.analogReadPin(side == 0 ? leftPin : rightPin)
    }

    /** Read both sensors once so every calculation uses the same pair. */
    export function sample() {
        const l = readPin(0)
        const r = readPin(1)
        const k = primed ? filterPercent / 100 : 0
        rawLeft = rawLeft * k + l * (1 - k)
        rawRight = rawRight * k + r * (1 - k)
        primed = true
        normLeft = leftCal.normalize(rawLeft)
        normRight = rightCal.normalize(rawRight)
    }

    /** 0 both white, 1 left black, 2 right black, 3 both black. */
    export function patternOf(left: number, right: number, threshold: number): number {
        return (left > threshold ? 1 : 0) + (right > threshold ? 2 : 0)
    }
}
