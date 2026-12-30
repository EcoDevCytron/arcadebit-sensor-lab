# SENSOR:LAB for the Cytron ARCADE:BIT

A Jacdac data logger and visualiser for the classroom. Plug Jacdac modules into the
ARCADE:BIT and watch them as pictures that react (a room turns from day to night with a
light sensor, a plant wilts with a soil sensor, a car parks with a distance sensor),
as live graphs and as numbers. Record up to four sensors at once, export CSV over USB,
and follow a step-by-step lesson for each of the 21 classroom modules (16 sensors,
5 outputs) chosen for students aged 8 to 16.

Download: [`SensorLab-ARCADEBIT.hex`](SensorLab-ARCADEBIT.hex). Copy it onto the
micro:bit V2's MICROBIT drive.

Full manual (setup, every screen, teacher guide, all lessons with quiz answers, all
services): [`docs/MANUAL.md`](docs/MANUAL.md).

![Home and EXPLORE](docs/img/explore.png)

## Features

- **EXPLORE**: every connected module with its live reading. Sensors have SCENE, GRAPH
  (last 15 s), DATA (raw value, format, readings per second, events) and INFO tabs.
  Outputs have a CONTROL tab that drives the real module from the D-pad.
- **LEARN**: an 8-topic Jacdac basics course with check-ups, then a lesson for each of
  the 21 module types: MEET IT → TRY IT (challenges checked live from the sensor) →
  HOW IT WORKS → MEASURE (record and reach a target change) → QUIZ. Steps unlock in
  order; stars are saved on the console.
- **LOGGER**: 4 channels, 8 sample rates (10 per second to 1 per minute), 8 stop
  options, 480 samples per channel, live CSV over USB or export afterwards, review
  with cursor and zoom, statistics, one recording saved in flash.
- **PRACTICE**: up to 8 virtual Jacdac modules that run inside the ARCADE:BIT, so every
  lesson works without hardware. They are real Jacdac servers, so EXPLORE, LEARN and the
  LOGGER treat them like plugged-in modules.
- **LIBRARY**: the 21 classroom modules and 12 system services (power module, hubs,
  other brains), with description, reading format, events, registers and commands.
- **HELP**: controls, connecting, practice modules, logger/USB, teacher notes, sound
  on/off, reset progress.

![Sensor scenes](docs/img/scenes.png)

### Modules with lessons and scenes

Version 1.1 keeps the modules that matter for learning at ages 8 to 16 and drops the
rest, so the program is smaller and the console has less to do.

| Group | Modules |
|---|---|
| Light & colour | Light level, Reflected light (line following), Colour sensor |
| Weather & air | Temperature, Humidity |
| Water & soil | Soil moisture |
| Sound | Sound level |
| Motion & position | Distance, Motion (PIR), Accelerometer, Compass, Magnet sensor (Hall) |
| Touch & controls | Button, Slider / knob, Rotary encoder |
| Body & health | Heart rate |
| Lights & displays | LED ring / RGB LEDs, Traffic light |
| Sound makers | Buzzer |
| Movers | Servo, Motor |

Removed in 1.1 (40 lessons):

| Removed | Why |
|---|---|
| Illuminance (lux), UV index | Light level and colour already teach light; lux and UV are specialist meters |
| Air pressure, Rain gauge, Wind speed, Wind direction | Weather-station kit modules, rarely in a classroom set |
| CO2, TVOC, Air quality index | Gas sensors: expensive, slow to warm up, three versions of one idea |
| Water level, pH, Conductivity | Soil moisture covers water sensing; pH and conductivity are lab-grade probes |
| Gyroscope, Magnetometer, Rotation speed, Position (x, y) | Advanced or duplicate: the accelerometer and compass teach motion and direction |
| Switch, Pressure button, Flex sensor, Gamepad, Keypad, Touch pads | Duplicates of the button and slider, or the console itself (gamepad) |
| Blood oxygen, Weight scale | Specialist modules; heart rate stays for body and health |
| Voltage, Current, Power supply, Real-time clock | Electronics-bench modules for older students; a clock module adds little to a sensor lab |
| Single RGB LED, Light bulb, 7-segment display, Dot matrix, Character screen, Braille display | Duplicates of the LED ring, or displays the ARCADE:BIT screen and 5x5 LEDs already cover |
| Sound player, Speech | Rare modules; the buzzer teaches sound output |
| Dual motors, Relay, Solenoid, Vibration motor | Servo and motor teach movement; the rest are specialist |

Other Jacdac modules still appear in EXPLORE as "Service 0x..." with their raw data,
but have no picture, graph, practice module or lesson. The Jacdac power module is listed
as a system service.

![Output panels](docs/img/outputs.png)
![Lessons](docs/img/learn.png)
![Logger](docs/img/logger.png)

## Controls

| Button | Action |
|---|---|
| D-pad | move, change values, LEFT/RIGHT switch tabs |
| A | choose / start / confirm |
| B | back |
| MENU | options for the current screen |

## Hardware notes

- The Jacdac bus runs on the micro:bit's **P12**, the pin the ARCADE:BIT hardware
  package names `PIN_JACK_TX`.
- CSV goes over the micro:bit's USB serial at 115200 baud.
- Motors, servos and LED rings may need a Jacdac power module.

## Testing

| Test | How | Result |
|---|---|---|
| Content and data | `npm test` (`tests/logic_test.js`): text blob decodes to the source, every scene script parses, every lesson's tasks / measure / quiz are well formed, event codes exist in the spec, every "do" challenge tag is emitted by the code, the module list is exactly the 21 kept modules and no code is left for removed ones | 2612 checks pass |
| Graph statistics and pixel rows | `npm test` (`tests/graph_test.js`) | 98953 checks pass |
| Reading formats parsed once (`cat.Fmt`) read and write the same bytes as a reference reader | `npm test` (`tests/pack_test.js`) | 2314 checks pass |
| Load in EXPLORE and PRACTICE with 8 practice modules on | simulator, `tests/hook_perf.ts` + `tests/steps_perf.json`: readings sent per second on each screen, frame rate | pass: readings sent per second 0 on the home screen and PRACTICE list, 14 in the EXPLORE list, 9-11 on a module screen (version 1.0: about 75 on every screen) |
| All 16 sensor scenes at low and high readings | simulator, `tests/hook_scenes.ts` + `tests/steps_scenes.json` | screenshots reviewed |
| All 5 output panels, with key presses | simulator, `tests/hook_panels.ts` | screenshots reviewed |
| Home, every main screen, menus | simulator, `tests/steps_tour.json` | pass |
| Practice light sensor in EXPLORE (scene, graph, data, info), LOGGER record / stop / review / zoom / statistics | simulator, `tests/steps_light.json` | pass |
| Full sensor lesson (all 5 steps), basics topic + quiz, output lesson (servo challenges) | simulator, `tests/steps_lesson.json`, `steps_basics.json`, `steps_servo.json` | pass |
| Hardware build fits in flash | `npm run build` | fits: 388,688 bytes of flash used (version 1.0: 434,384), about 89 KB free |
| ARCADE:BIT, buttons left alone | diagnostic build printing button state over USB serial | no phantom presses |
| ARCADE:BIT + Jacdac rotary encoder module on P12 | same diagnostic, listing modules | found (Button + Rotary encoder services), readings streaming |
| ARCADE:BIT, full use by a person | | **not yet tested** |

Notes from the first hardware tests:

- The ARCADE:BIT has a "smart display" (`DISPLAY_TYPE = 4242`): the screen's
  co-processor reports the buttons, and the screen driver raises key-down / key-up
  events (`jddisplay.cpp`). `keys.ts` listens to those events. The button-multiplexer
  pins in the config are not used: one of them is the display's MISO line. Reading
  them caused phantom presses in the first build, and registering buttons with the
  multiplexer driver gave no presses at all in the second.
- Still to check on hardware: that every button press registers once, Jacdac events
  (encoder clicks, button presses), identify, output modules, CSV over USB, saving to
  flash, sound and the 5×5 LEDs.

Run the simulator tests with `sh tests/run_sim.sh tests/steps_tour.json tests/out/tour`
(add a hook file as a third argument, e.g. `tests/hook_scenes.ts`). The load test is
`sh tests/run_sim.sh tests/steps_perf.json tests/out/perf tests/hook_perf.ts`; it prints
`PERF PASS` or `PERF FAIL` in `tests/out/perf/log.txt`. They need
puppeteer, Edge or Chrome (`BROWSER`), and the arcadebit-gamedev skill's `simrun.js`
(`SKILL_TOOLS`).

## Building

```
npm install          # MakeCode toolchain (pxt-arcade 4.2.2)
npm run setup        # once: pxt target + install packages
npm run build        # regenerates catdata.ts and docs/MANUAL.md, builds SensorLab-ARCADEBIT.hex
npm test
```

### How it fits on the micro:bit

A micro:bit V2 has about 152 KB of flash left for the program once the Jacdac stack
is included. To fit:

- **Text** (lessons, descriptions, scene scripts) is generated by `tools/gen.js` from
  `content/modules.js`, `content/scenes.js` and the Jacdac service specifications into
  one byte-pair-encoded blob in `catdata.ts` (about 34,000 characters in 21 KB; it was
  81,000 characters in 49 KB before version 1.1 cut the module list).
  Edit the content files, not `catdata.ts`.
- **Scenes** are small drawing scripts (`content/scenes.js`, grammar at the top of the
  file) that `scenes.ts` interprets, instead of drawing code for each sensor.
- **No game engine.** `hw/arcadebit-lab` is a copy of the ARCADE:BIT hardware package
  without the `game` dependency and the radio-only `rssi.cpp`. The lab runs its own
  frame loop (`app.ts`) and reads the buttons in `keys.ts`.

### Keeping the console responsive (version 1.1)

The first version froze for a moment now and then in EXPLORE and with practice
modules, and Jacdac modules sometimes dropped off. Causes and fixes:

- **Every module streamed all the time.** `jd.ts` told every sensor (and every
  practice module) to stream as fast as it could and renewed that every 4 s, even
  when no screen showed it: with 8 practice modules that was about 75 readings a
  second to send, receive and decode. Now a screen asks for the modules it shows
  (`Mod.want`): 10 readings a second on a module's own screen, in lessons and in the
  logger, 2 a second for the rows of the EXPLORE list, and nothing for the rest.
  Modules nobody asks for are told to stop.
- **Each reading made garbage.** Decoding a reading split and parsed its format text
  every time (`cat.unpack`), and practice modules did the same to send one. Formats
  are now parsed once (`cat.Fmt`) and readings are written into the module's array.
- **Practice modules recalculated every frame** with new arrays and closures; now
  10 times a second, in place.
- **The frame loop left Jacdac 5 ms.** 30 frames a second with `pause(5)` after a slow
  frame starved the Jacdac fiber; the receive queue overflowed and modules timed out.
  Now 20 frames a second and at least 15 ms back every frame (`app.ts`).
- **Text decoded every frame**: the INFO tab decoded and wrapped the description, the
  DATA tab of outputs split the register list, and button scenes decoded event names
  on every frame. They are decoded once now.
- The Jacdac role manager is off (the lab talks to services directly).

`tools/extract_services.js` rebuilds `tools/services.json` from a checkout of
[pxt-jacdac](https://github.com/jacdac/pxt-jacdac) (v1.9.42) in `../_research/pxt-jacdac`
(`npm run gen`).

## Credits

Jacdac is an open-source project by Microsoft Research (MIT licence); the service list
and formats come from the Jacdac specification via pxt-jacdac. Built with Microsoft
MakeCode Arcade for the Cytron ARCADE:BIT.
