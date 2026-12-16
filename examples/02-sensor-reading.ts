// Open the serial console to see the graph. Slide the robot over the line by hand.
salamRobotics.setSensorPins(AnalogPin.P1, AnalogPin.P2)
basic.forever(function () {
    serial.writeValue("left", salamRobotics.rawSensor(salamRobotics.Side.Left))
    serial.writeValue("right", salamRobotics.rawSensor(salamRobotics.Side.Right))
    basic.pause(100)
})
