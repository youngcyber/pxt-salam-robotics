// Lift the wheels first. Each wheel should turn FORWARD in turn.
// Wrong wheel: swap the ports. Wrong way: reverse that motor.
salamRobotics.initialize()
salamRobotics.setMotorPorts(salamRobotics.MotorPort.M1, salamRobotics.MotorPort.M2)
salamRobotics.setMotorDirection(salamRobotics.Side.Left, salamRobotics.MotorDirection.Normal)
salamRobotics.setMotorDirection(salamRobotics.Side.Right, salamRobotics.MotorDirection.Normal)
input.onButtonPressed(Button.A, function () {
    basic.showString("L")
    salamRobotics.drive(40, 0)
    basic.pause(1000)
    salamRobotics.stop()
    basic.showString("R")
    salamRobotics.drive(0, 40)
    basic.pause(1000)
    salamRobotics.stop()
    basic.clearScreen()
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.forwardFor(50, 1000)
    salamRobotics.drive(-40, 40)
    basic.pause(500)
    salamRobotics.stop()
})
