# SENSOR:LAB for the Cytron ARCADE:BIT

A Jacdac data logger and visualiser for the classroom. Plug Jacdac modules into the
ARCADE:BIT and watch them as pictures that react (a room turns from day to night with a
light sensor, a plant wilts with a soil sensor, a car parks with a distance sensor),
as live graphs and as numbers. Record up to four sensors at once, export CSV over USB,
and follow a step-by-step lesson for every type of module.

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
  61 module types: MEET IT → TRY IT (challenges checked live from the sensor) →
  HOW IT WORKS → MEASURE (record and reach a target change) → QUIZ. Steps unlock in
  order; stars are saved on the console.
- **LOGGER**: 4 channels, 8 sample rates (10 per second to 1 per minute), 8 stop
  options, 480 samples per channel, live CSV over USB or export afterwards, review
  with cursor and zoom, statistics, one recording saved in flash.
- **PRACTICE**: up to 8 virtual Jacdac modules that run inside the ARCADE:BIT, so every
  lesson works without hardware. They are real Jacdac servers, so EXPLORE, LEARN and the
  LOGGER treat them like plugged-in modules.
- **LIBRARY**: all 116 Jacdac services from the specification, with description,
  reading format, events, registers and commands.
- **HELP**: controls, connecting, practice modules, logger/USB, teacher notes, sound
  on/off, reset progress.

![Sensor scenes](docs/img/scenes.png)

### Modules with lessons and scenes

| Group | Modules |
|---|---|
| Light & colour | Light level, Illuminance (lux), Reflected light, UV index, Colour sensor |
| Weather & air | Temperature, Humidity, Air pressure, Rain gauge, Wind speed, Wind direction, CO2, TVOC, Air quality index |
| Water & soil | Soil moisture, Water level, pH, Conductivity |
| Sound | Sound level |
| Motion & position | Distance, Motion (PIR), Accelerometer, Gyroscope, Compass, Magnetometer, Magnet sensor (Hall), Rotation speed, Position (x, y) |
| Touch & controls | Button, Switch, Pressure button, Slider / knob, Rotary encoder, Flex sensor, Gamepad, Keypad, Touch pads |
| Body & health | Heart rate, Blood oxygen, Weight scale |
| Electricity & time | Voltage, Current, Power supply, Real-time clock |
| Lights & displays | LED ring / RGB LEDs, Single RGB LED, Light bulb, Traffic light, 7-segment display, Dot matrix, Character screen, Braille display |
| Sound makers | Buzzer, Sound player, Speech |
| Movers | Servo, Motor, Dual motors, Relay, Solenoid, Vibration motor |

Every other Jacdac service is still recognised: it appears in EXPLORE with GRAPH, DATA
and INFO tabs and in the LIBRARY.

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
| Content and data | `npm test` (`tests/logic_test.js`): text blob decodes to the source, every scene script parses, every lesson's tasks / measure / quiz are well formed, event codes exist in the spec, every "do" challenge tag is emitted by the code | 5187 checks pass |
| All 44 sensor scenes at low and high readings | simulator, `tests/hook_scenes.ts` + `tests/steps_scenes.json` | screenshots reviewed |
| All 17 output panels, with key presses | simulator, `tests/hook_panels.ts` | screenshots reviewed |
| Home, every main screen, menus | simulator, `tests/steps_tour.json` | pass |
| Practice light sensor in EXPLORE (scene, graph, data, info), LOGGER record / stop / review / zoom / statistics | simulator, `tests/steps_light.json` | pass |
| Full sensor lesson (all 5 steps), basics topic + quiz, output lesson (servo challenges) | simulator, `tests/steps_lesson.json`, `steps_basics.json`, `steps_servo.json` | pass |
| Hardware build fits in flash | `npm run build` | fits, about 44 KB free |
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
(add a hook file as a third argument, e.g. `tests/hook_scenes.ts`). They need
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
  one byte-pair-encoded blob in `catdata.ts` (about 81,000 characters in 49 KB).
  Edit the content files, not `catdata.ts`.
- **Scenes** are small drawing scripts (`content/scenes.js`, grammar at the top of the
  file) that `scenes.ts` interprets, instead of drawing code for each sensor.
- **No game engine.** `hw/arcadebit-lab` is a copy of the ARCADE:BIT hardware package
  without the `game` dependency and the radio-only `rssi.cpp`. The lab runs its own
  frame loop (`app.ts`) and reads the buttons in `keys.ts`.

`tools/extract_services.js` rebuilds `tools/services.json` from a checkout of
[pxt-jacdac](https://github.com/jacdac/pxt-jacdac) (v1.9.42) in `../_research/pxt-jacdac`
(`npm run gen`).

## Credits

Jacdac is an open-source project by Microsoft Research (MIT licence); the service list
and formats come from the Jacdac specification via pxt-jacdac. Built with Microsoft
MakeCode Arcade for the Cytron ARCADE:BIT.
