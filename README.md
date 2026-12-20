# Salam Robotics

MakeCode blocks for line-following robots with a BBC micro:bit V2, the DFRobot micro:Driver DFR0548 and two analog reflectance sensors. Students can start with If-Else, move on to P and PD, and then run a whole competition course with junctions, turns, gaps and a finish area.

**สรุปภาษาไทยอยู่ที่ [เริ่มต้นใช้งานภาษาไทย](#เริ่มต้นใช้งานภาษาไทย)**

> Status: the code compiles and passes simulated tests. It has **not yet been tested on a real robot**. See [Hardware tests still to do](#hardware-tests-still-to-do).

## Install

1. Open [makecode.microbit.org](https://makecode.microbit.org) and create a project.
2. Choose **Extensions**, paste the GitHub address of this repository, and select it.
3. The **Salam Robotics** category appears. The DFRobot motor extension is added automatically.

The blocks include Thai texts, but the micro:bit editor does not offer Thai as a language yet, so they appear in English.

## Hardware and wiring

| Part | Connection |
| --- | --- |
| Left motor (N20, 6 V, 300 RPM, 43 mm wheel) | M1: red to M1+, black to M1- |
| Right motor | M2: red to M2+, black to M2- |
| Left sensor (RPR220 module) | signal to **P0**, with 3V3 and GND from the same row |
| Right sensor | signal to **P1**, with 3V3 and GND from the same row |
| Power | regulated 5 V to the board's power input |

From the official DFR0548 V2.0 schematic:

- **Sensors:** the P0-P16 header supplies **3.3 V**, which is safe for the micro:bit. The servo header (S1-S8) supplies the **battery input voltage, about 5 V**. Do not power a sensor from it: its output could exceed what a micro:bit pin allows.
- **Power:** the board accepts 3.5-5.5 V. Two 18650 cells in series give up to 8.4 V and will damage it without a 5 V regulator.
- **Motors:** they receive the input voltage, so a "6 V 300 RPM" motor reaches about 250 RPM at 5 V. The current-sense pins are tied to ground, so the board does not limit motor current by itself. Do not hold the wheels still while driving.

### Where to put the sensors

This matters more than any gain. The line must fit **between** the sensors, with both on white when the robot is centred.

| Distance between sensor centres, 20 mm line | Simulated courses finished |
| --- | --- |
| 20 mm | 43% |
| 24 mm | 83% |
| 28-50 mm | 100% |
| 60 mm | 98% |

Start with 32-40 mm for a 20 mm line. For another line width, use the line width plus 12-20 mm.

## First run

1. Lift the wheels and run [examples/01-motor-test.ts](examples/01-motor-test.ts). Each wheel must turn **forward**. If not, use `set left motor direction reversed`.
2. Put the robot down with the line between the sensors, and run `auto calibrate`. The robot swings across the line and returns to it.
3. Check `calibration is valid`. If it is not, move the sensors closer to the floor (about 3-8 mm) and repeat.
4. Run [examples/06-pd-control.ts](examples/06-pd-control.ts).

```blocks
salamRobotics.initialize()
salamRobotics.setBaseSpeed(40)
salamRobotics.setGains(0.05, 0.001)
input.onButtonPressed(Button.A, function () {
    salamRobotics.autoCalibrate(30, 1000)
})
input.onButtonPressed(Button.B, function () {
    salamRobotics.followFor(10000)
})
```

**Use `while true` with `wait for next control update`, not `forever`.** `forever` adds 20 ms to every round, which halves the control rate.

Calibration is lost when the power goes off, unless you use `save calibration` and `load saved calibration`. Flashing a new program can erase it, so calibrate again after flashing.

## If-Else, P and PD

| | If-Else | P | PD |
| --- | --- | --- | --- |
| Steering | three fixed actions | grows with the error | also reacts to how fast the error changes |
| Movement | zigzags all the time | smoother, but swings when Kp is high | swings are damped |
| Overshoot | large | medium | small |
| Response | all or nothing | in proportion | earliest, but sensitive to noise |
| Tuning | 2 speeds | Kp | Kp and Kd |

```
error      = left - right                 (-1000 to 1000)
derivative = change in error / seconds    (measured time)
correction = Kp * error + Kd * derivative
left  = base - correction
right = base + correction
```

A positive correction steers left. If a wheel would go above 100%, both wheels are lowered by the same amount, so the robot still turns as hard as asked.

[Example 12](examples/12-write-your-own-pd.ts) builds PD from basic blocks, so students can change the algorithm itself.

### Tuning

1. Set `Kd = 0`, base speed 40 and `Kp = 0.02`.
2. Raise Kp in steps of 0.01 until the robot follows curves but begins to swing.
3. Raise Kd in steps of 0.0005 until the swing fades. Kd is small because time is in seconds. If the robot shakes, lower Kd.
4. Raise the base speed by 5 and repeat.
5. When PD is reliable, switch to adaptive PD, starting with 35 to 70.

In simulation, Kp 0.05 with Kd 0.001-0.002 was the best starting area, and Kp 0.08 and above swung more and was slower. Your robot will differ.

| Section | Adaptive speed to try |
| --- | --- |
| Straight | 60-80% |
| Gentle curve | 45-60% |
| Sharp curve | 25-40% |

Two sensors cannot see a curve before they reach it. Adaptive speed reacts to the curve; it does not predict it.

## Junctions

A junction is counted when both sensors are black for several readings in a row (default 2). Thin cross lines need `samples 1`. It then stays locked for 200 ms, and until both sensors have left the black area, so one junction counts once.

```mermaid
flowchart LR
    A[Outside] -->|both black x 2| B[Inside: count + 1]
    B -->|not both black x 2, and lock time over| A
```

- `follow line to junction number 2` stops **at** the second junction from where the robot is now.
- `pass 2 junctions` ends **after** the second junction.
- Two sensors cannot tell a T-junction from a crossroads. Your program must know the course.
- An L-shaped corner blackens only one sensor, so it is not a junction. Use `follow line and turn left at next corner`.

## Turns

`turn left until line` rolls into the junction, spins, waits until the old line is out of view, finds the new line, centres on it and resets PD. Adjust `set turn speed, roll in`: the wheels should be over the junction when the spin starts.

`turn left about 90°` uses time only. Measure the time for your robot and enter it with `set 90° turn time`. It changes with battery and floor.

## Gaps

With the line between the sensors, both sensors see white during normal straight driving too. White alone therefore does not prove there is a gap.

- **Short gap on a straight section:** no block needed, the robot drives straight across.
- **Known gap:** use `cross gap` at that point of the mission.
- **Unknown gap:** turn on `gap recovery`. The robot slows down on white, and searches from the last known side when white lasts too long. Set the time longer than the longest straight section the robot can drive without touching an edge.

## Missions and safety

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> FOLLOW_LINE: start mission
    FOLLOW_LINE --> APPROACH_JUNCTION: follow to junction
    FOLLOW_LINE --> CROSS_JUNCTION: pass junctions
    APPROACH_JUNCTION --> TURN_LEFT
    APPROACH_JUNCTION --> TURN_RIGHT
    CROSS_JUNCTION --> FOLLOW_LINE
    TURN_LEFT --> FOLLOW_LINE: line found
    TURN_RIGHT --> FOLLOW_LINE: line found
    FOLLOW_LINE --> CROSS_GAP: white
    CROSS_GAP --> FOLLOW_LINE: line found
    CROSS_GAP --> RECOVER_LINE: white too long
    RECOVER_LINE --> FOLLOW_LINE: line found
    FOLLOW_LINE --> FINISHED: finish mission
    FOLLOW_LINE --> ERROR: timeout or invalid calibration
    ERROR --> IDLE: reset mission
```

[Example 11](examples/11-full-mission.ts) is a complete course. Change the order of its blocks to match yours.

- Every navigation block has a timeout and stops the motors when it fails.
- During a mission, a failure changes the state to ERROR. All later motor commands are ignored until `start mission` or `reset mission`.
- Only one command controls the motors. A new `drive` or `stop` cancels running navigation. One-step `follow line once` blocks wait while navigation runs.
- `after each navigation: keep rolling` saves time between blocks. If no block follows within 250 ms, the robot stops.
- The finish area is black under both sensors for 300 ms by default. It also counts as one junction.
- The sensors measure brightness only. They cannot recognise coloured markers.

## Blocks

| Group | Blocks |
| --- | --- |
| Setup | initialize, motor ports, motor direction, sensor pins, trim, wheel, control interval, acceleration limit, minimum speed |
| Motors | drive, drive one motor, forward, backward, spin, stop, forward or backward for a time, drive about a distance |
| Sensors | raw, calibrated, sees black, pattern, line error, threshold, smoothing |
| Calibration | capture white, capture black, auto, manual, save, load, valid, stored values, reset |
| If–Else Control | speeds, one step, both white and both black actions, last side strength |
| P Control | base speed, Kp, one step, error, correction, steering direction, correction limit |
| PD Control | Kd, gains, one step, adaptive speed, adaptive step, tuning, derivative, reset, smoothing, wait for next update |
| Navigation | method, to junction, pass junctions, until event, for a time, turns, turn at next corner, junction count and settings, gap, search, recovery |
| Mission | start, finish, emergency stop, reset, state, time, finish area |
| Diagnostics | serial debug, items, interval, print, control time, motor speed |

## Troubleshooting

| Problem | Try |
| --- | --- |
| Robot does not move at all | Is calibration valid? Is the mission in ERROR? Is the board's power switch on? |
| Robot turns away from the line | Run the motor test first. Then check that the left sensor is on P0. |
| Robot drifts on a straight | Change `set motor trim` in steps of 2 |
| Wheels hum but do not turn | Raise `set minimum motor speed` until they just turn |
| Junctions counted twice | Raise the lock time |
| Junctions missed | Lower the speed, or set the samples to 1 |
| Junctions counted where there are none | Calibrate again, and move the sensors further apart |
| Robot stutters while debugging | Serial output takes time. Turn it off for races. |

## Technical notes

| | |
| --- | --- |
| Motor driver | [DFRobot/pxt-motor](https://github.com/DFRobot/pxt-motor), pinned to commit `3af4091584abe939ea773e09a82da683dbff0f70` because the project has no releases |
| Used functions | `motor.MotorRun(index, direction, speed 0-255)` and `motor.motorStop(index)` |
| Direction | `Dir.CW` drives the + terminal (checked against the source and the V2.0 schematic) |
| Stop | both outputs off, so the robot coasts. DFRobot's extension has no brake. |
| PWM | DFRobot's extension uses **50 Hz** for motors and servos, so a new speed can take up to 20 ms to reach the motor |
| Control interval | 10 ms requested. The micro:bit wakes tasks in steps of about 4 ms, so about 12 ms is expected. PD uses the measured time. `longest control time` shows the real value. |

### Development

```
npm install
npm run verify
```

The extension needs a micro:bit **V2**, because it stores the calibration in flash memory.

This compiles the extension with the MakeCode compiler, checks the Thai texts, runs the tests, and compiles every example and converts it to blocks. The tests run the real extension and the real DFRobot source on a simulated board, robot and track ([tests/robot.js](tests/robot.js)).

### Hardware tests still to do

- [ ] Motor direction and ports on DFR0548 V2.0
- [ ] Sensor raw values on white and black, with the real modules
- [ ] Average and longest control time on a micro:bit V2
- [ ] Auto calibration on the competition surface
- [ ] Kp, Kd and adaptive speeds
- [ ] Junction counting at full speed, at least 20 runs
- [ ] Turn speed, roll-in time and 90° time
- [ ] Gap crossing
- [ ] Motor and driver temperature after several runs

## เริ่มต้นใช้งานภาษาไทย

1. เปิด makecode.microbit.org สร้างโปรเจกต์ เลือก **ส่วนขยาย (Extensions)** แล้ววางที่อยู่ GitHub ของโปรเจกต์นี้
   (เว็บ MakeCode ของ micro:bit ยังไม่มีภาษาไทยให้เลือก บล็อกจึงแสดงเป็นภาษาอังกฤษ)
2. ต่อมอเตอร์ซ้ายที่ M1 มอเตอร์ขวาที่ M2 เซนเซอร์ซ้ายที่ P0 เซนเซอร์ขวาที่ P1
3. จ่ายไฟให้เซนเซอร์จากแถว P0-P16 (3.3V) เท่านั้น **ห้ามใช้แถวเซอร์โว S1-S8** เพราะเป็นไฟ 5V
4. ไฟเข้าบอร์ดต้องเป็น 5V จากวงจรแปลงไฟ ห้ามต่อถ่าน 18650 สองก้อนอนุกรมเข้าบอร์ดโดยตรง
5. วางเซนเซอร์ให้เส้นอยู่ **ระหว่าง** เซนเซอร์สองตัว เส้นกว้าง 20 มม. ให้ห่างกันประมาณ 32-40 มม.
6. ยกล้อลอย แล้วใช้ตัวอย่าง 01 ตรวจว่าล้อหมุนเดินหน้าทั้งสองข้าง ถ้าผิดให้ใช้บล็อก `ตั้งทิศมอเตอร์`
7. วางหุ่นคร่อมเส้น แล้วใช้บล็อก `คาลิเบรตอัตโนมัติ`
8. ใช้ตัวอย่าง 06 (PD) เริ่มที่ความเร็ว 40, Kp 0.05, Kd 0.001

**เลือกวิธีควบคุม**

- **If-Else** เลี้ยวแรงเท่ากันทุกครั้ง หุ่นจึงส่ายตลอด เหมาะกับการเริ่มเรียน
- **P** เลี้ยวแรงตามระยะที่หลุดจากเส้น นุ่มกว่า แต่ถ้า Kp สูงเกินไปจะแกว่งและเลี้ยวเกิน
- **PD** ดูด้วยว่าหลุดเร็วแค่ไหน จึงช่วยหยุดการแกว่งและวิ่งได้เร็วขึ้น แต่ถ้า Kd สูงเกินไปหุ่นจะสั่น

**วิธีจูน**

1. ตั้ง Kd = 0 แล้วเพิ่ม Kp ทีละ 0.01 จนหุ่นเข้าโค้งได้และเริ่มแกว่ง
2. เพิ่ม Kd ทีละ 0.0005 จนหายแกว่ง
3. เพิ่มความเร็วทีละ 5 แล้วจูนซ้ำ
4. เมื่อวิ่งนิ่งแล้ว ค่อยเปลี่ยนเป็น PD ปรับความเร็ว

**ก่อนแข่ง**

- กด `บันทึกค่าคาลิเบรต` หลังคาลิเบรต แล้วให้โปรแกรมแข่งเริ่มด้วย `ใช้ค่าคาลิเบรตที่บันทึกไว้`
- คาลิเบรตใหม่บนสนามจริงทุกครั้ง เพราะแสงและพื้นต่างกัน
- ปิดบล็อก `ส่งค่าดีบักทางซีเรียล`
- ใช้ถ่านที่ชาร์จเต็มเหมือนตอนซ้อม
- ใช้ `while true` กับบล็อก `รอรอบควบคุมถัดไป` แทน `ตลอดไป (forever)`

## License

MIT, see [LICENSE](LICENSE). The motor driver is a separate dependency by DFRobot. Its source header states the GNU Lesser General Public License, and none of its code is copied here.

## Supported targets

* for PXT/microbit

<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
