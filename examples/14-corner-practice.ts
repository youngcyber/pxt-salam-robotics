// Corner practice for the competition course: from after the three cross lines to the finish.
// Put the robot on the line after the last cross line, facing the gap. A: calibrate. B: drive.
// To start at a later corner, set firstCorner (1 to 6) and put the robot on the straight before it.
// For a small practice course, set lastCorner: the robot stops shortly after that corner.
// A tick means the finish was reached. A number is the corner where the robot failed (7 = last straight).
let firstCorner = 1
let lastCorner = 6
let cornerSpeed = 40
// Robot drives past the corner before turning: lower rollIn by 20. Turns too early: raise it by 20.
let rollIn = 200
// Robot swings past the new line: lower turnSpeed to 30.
let turnSpeed = 30
let step = 0
let ok = false
salamRobotics.initialize()
salamRobotics.setGains(0.05, 0.001)
salamRobotics.setNavigationMode(salamRobotics.FollowMode.AdaptivePD)
salamRobotics.setAfterNavigation(salamRobotics.AfterNavigation.KeepRolling)
salamRobotics.setAdaptiveSpeed(35, cornerSpeed)
salamRobotics.tuneAdaptive(100, 60)
salamRobotics.setTurn(turnSpeed, rollIn)
salamRobotics.configureCorner(3, 400)
salamRobotics.loadCalibration()
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
    if (salamRobotics.isCalibrationValid()) {
        salamRobotics.saveCalibration()
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
})
input.onButtonPressed(Button.B, function () {
    basic.clearScreen()
    ok = true
    salamRobotics.startMission(60000)
    // Corner 1: after the gap, at checkpoint 4
    if (ok && firstCorner <= 1 && lastCorner >= 1) {
        step = 1
        salamRobotics.turnAtCorner(salamRobotics.Side.Left, 10000)
        ok = salamRobotics.navigationSucceeded()
    }
    if (ok && firstCorner <= 2 && lastCorner >= 2) {
        step = 2
        salamRobotics.turnAtCorner(salamRobotics.Side.Right, 5000)
        ok = salamRobotics.navigationSucceeded()
    }
    if (ok && firstCorner <= 3 && lastCorner >= 3) {
        step = 3
        // Long straight before corner 3: ignore corners longer, so a swing after corner 2 is not taken for a corner
        salamRobotics.configureCorner(3, 900)
        salamRobotics.turnAtCorner(salamRobotics.Side.Left, 5000)
        salamRobotics.configureCorner(3, 400)
        ok = salamRobotics.navigationSucceeded()
    }
    // Corner 4: left at the T, before the dead end (checkpoint 5)
    if (ok && firstCorner <= 4 && lastCorner >= 4) {
        step = 4
        salamRobotics.turnAtCorner(salamRobotics.Side.Left, 5000)
        ok = salamRobotics.navigationSucceeded()
    }
    if (ok && firstCorner <= 5 && lastCorner >= 5) {
        step = 5
        salamRobotics.turnAtCorner(salamRobotics.Side.Right, 5000)
        ok = salamRobotics.navigationSucceeded()
    }
    if (ok && firstCorner <= 6 && lastCorner >= 6) {
        step = 6
        // Long straight before corner 6: the same as before corner 3
        salamRobotics.configureCorner(3, 900)
        salamRobotics.turnAtCorner(salamRobotics.Side.Left, 5000)
        salamRobotics.configureCorner(3, 400)
        ok = salamRobotics.navigationSucceeded()
    }
    // Checkpoint 6 and Finish
    if (ok && lastCorner >= 6) {
        step = 7
        salamRobotics.followFor(2500)
        ok = salamRobotics.navigationSucceeded()
    } else if (ok) {
        salamRobotics.followFor(600)
        ok = salamRobotics.navigationSucceeded()
    }
    if (ok) {
        salamRobotics.finishMission()
        basic.showIcon(IconNames.Yes)
    } else {
        salamRobotics.stop()
        basic.showNumber(step)
    }
})
input.onGesture(Gesture.LogoDown, function () {
    salamRobotics.emergencyStop()
})
