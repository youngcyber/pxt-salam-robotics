// PD: the D part damps the swing. Tune Kp with Kd = 0 first.
// A: calibrate (line between the sensors). B: start or stop.
let running = false
salamRobotics.initialize()
salamRobotics.setBaseSpeed(40)
salamRobotics.setGains(0.05, 0.001)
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
        salamRobotics.followPD()
    }
    salamRobotics.waitForNextUpdate()
}
