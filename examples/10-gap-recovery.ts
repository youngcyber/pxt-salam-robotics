// The longest white time must be longer than the robot needs to cross a gap.
salamRobotics.initialize()
salamRobotics.setBaseSpeed(40)
salamRobotics.setGains(0.05, 0.001)
salamRobotics.setGapRecovery(true, 800, 30)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.followToJunction(1, 15000)
    if (salamRobotics.navigationSucceeded()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
