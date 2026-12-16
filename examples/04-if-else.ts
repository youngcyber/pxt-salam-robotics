// If-Else: three fixed actions, so the robot zigzags.
// A: calibrate (line between the sensors). B: start or stop.
let running = false
salamRobotics.initialize()
salamRobotics.setIfElse(40, 25)
salamRobotics.setPolicies(salamRobotics.BothWhitePolicy.Straight, salamRobotics.BothBlackPolicy.Straight)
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
        salamRobotics.followIfElse()
    }
    salamRobotics.waitForNextUpdate()
}
