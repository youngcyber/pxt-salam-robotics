// Compiled only when this repository is opened as a project.
// The automated tests are in tests/ (npm test); this is the on-robot self check.
// A: auto calibrate. B: follow the line for 3 seconds. A+B: spin the wheels.
salamRobotics.initialize()
salamRobotics.setGains(0.05, 0.001)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
    if (salamRobotics.isCalibrationValid()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.followFor(3000)
    basic.showNumber(Math.round(salamRobotics.loopTime(salamRobotics.LoopStat.Longest)))
})
input.onButtonPressed(Button.AB, function () {
    salamRobotics.forwardFor(40, 1000)
})
