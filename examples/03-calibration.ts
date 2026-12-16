// A: both sensors on white. B: both sensors on black. A+B: automatic, line between the sensors.
input.onButtonPressed(Button.A, function () {
    salamRobotics.captureWhite()
    basic.showString("W")
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.captureBlack()
    basic.showString("B")
})
input.onButtonPressed(Button.AB, function () {
    salamRobotics.autoCalibrate(30, 1000)
    if (salamRobotics.isCalibrationValid()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.No)
    }
    // Write these numbers down for the "calibrate left sensor white black" block.
    serial.writeValue("whiteL", salamRobotics.storedWhite(salamRobotics.Side.Left))
    serial.writeValue("blackL", salamRobotics.storedBlack(salamRobotics.Side.Left))
    serial.writeValue("whiteR", salamRobotics.storedWhite(salamRobotics.Side.Right))
    serial.writeValue("blackR", salamRobotics.storedBlack(salamRobotics.Side.Right))
})
