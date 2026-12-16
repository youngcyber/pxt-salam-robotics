// Stop at the third junction and show the count.
salamRobotics.initialize()
salamRobotics.setNavigationMode(salamRobotics.FollowMode.PD)
salamRobotics.setBaseSpeed(40)
salamRobotics.setGains(0.05, 0.001)
salamRobotics.configureJunction(500, 2, 200)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.resetJunctionCount()
    salamRobotics.followToJunction(3, 15000)
    if (salamRobotics.navigationSucceeded()) {
        basic.showNumber(salamRobotics.junctionCount())
    } else {
        basic.showIcon(IconNames.No)
    }
})
