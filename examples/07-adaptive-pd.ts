// Adaptive PD: fast when calm, slow when steering hard.
// A: calibrate (line between the sensors). B: start or stop.
let running = false
salamRobotics.initialize()
salamRobotics.setGains(0.05, 0.001)
salamRobotics.setAdaptiveSpeed(35, 70)
salamRobotics.tuneAdaptive(100, 60)
input.onButtonPressed(Button.A, function () {
    running = false
    salamRobotics.autoCalibrate(30, 1000)
    if (salamRobotics.isCalibrationValid()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
input.onButtonPressed(Button.B, function () {
    running = !(running)
    if (running) {
        salamRobotics.resetPD()
    } else {
        salamRobotics.stop()
    }
})
while (true) {
    if (running) {
        salamRobotics.followAdaptivePD()
    }
    salamRobotics.waitForNextUpdate()
}
