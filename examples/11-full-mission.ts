// Example course: pass 1 junction, left at the next, right at a T-junction, stop in the finish area.
// Change the order of the blocks to match your own course.
salamRobotics.initialize()
salamRobotics.setNavigationMode(salamRobotics.FollowMode.AdaptivePD)
salamRobotics.setGains(0.05, 0.001)
salamRobotics.setAdaptiveSpeed(35, 70)
salamRobotics.setTurn(35, 250)
salamRobotics.setFinishArea(300)
salamRobotics.setAfterNavigation(salamRobotics.AfterNavigation.KeepRolling)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
    if (salamRobotics.isCalibrationValid()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
input.onButtonPressed(Button.B, function () {
    basic.clearScreen()
    salamRobotics.startMission(60000)
    salamRobotics.passJunctions(1, 10000)
    salamRobotics.followToJunction(1, 10000)
    salamRobotics.turnUntilLine(salamRobotics.Side.Left, 2000)
    salamRobotics.followToJunction(1, 10000)
    salamRobotics.turnUntilLine(salamRobotics.Side.Right, 2000)
    salamRobotics.followUntil(salamRobotics.NavEvent.FinishArea, 20000)
    if (salamRobotics.navigationSucceeded()) {
        salamRobotics.finishMission()
        basic.showNumber(Math.round(salamRobotics.missionTime() / 1000))
    } else {
        basic.showIcon(IconNames.No)
    }
})
input.onGesture(Gesture.LogoDown, function () {
    salamRobotics.emergencyStop()
})
