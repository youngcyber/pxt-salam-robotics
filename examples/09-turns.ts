// Turn left at the first junction, right at the next, then turn around.
salamRobotics.initialize()
salamRobotics.setBaseSpeed(40)
salamRobotics.setGains(0.05, 0.001)
salamRobotics.setTurn(35, 250)
salamRobotics.setTurn90Time(350)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.startMission(30000)
    salamRobotics.followToJunction(1, 8000)
    salamRobotics.turnUntilLine(salamRobotics.Side.Left, 2000)
    salamRobotics.followToJunction(1, 8000)
    salamRobotics.turnUntilLine(salamRobotics.Side.Right, 2000)
    salamRobotics.followFor(1000)
    salamRobotics.turnAround(3000)
    if (salamRobotics.navigationSucceeded()) {
        salamRobotics.finishMission()
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
