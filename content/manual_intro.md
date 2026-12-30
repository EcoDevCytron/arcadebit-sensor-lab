# SENSOR:LAB manual

SENSOR:LAB turns the Cytron ARCADE:BIT into a classroom sensor lab. Students plug in
Jacdac modules, see each reading as a picture that changes (a room that turns from
day to night, a plant that wilts, a car that parks), watch the numbers on a live
graph, record data, and work through a lesson for every type of module.

This manual has four parts:

1. **Using SENSOR:LAB**: setting up, controls, every screen, the data logger, USB export and a guide for teachers.
2. **Jacdac basics course**: the 8 short topics in LEARN, with the check-up answers.
3. **Module lessons**: every lesson as it appears on the console, with the TRY IT challenges, the MEASURE task and the quiz answers.
4. **Module types**: the list of module types the lab recognises.

## Part 1 - Using SENSOR:LAB

### What you need

- A Cytron ARCADE:BIT with a micro:bit V2 and batteries or USB power.
- The file `SensorLab-ARCADEBIT.hex`.
- Jacdac modules and cables (optional: every lesson also works with the built-in PRACTICE modules).
- A USB cable and a computer, if you want to copy recordings into a spreadsheet.

### Installing

1. Connect the micro:bit to a computer with a USB cable. It appears as a drive called **MICROBIT**.
2. Copy `SensorLab-ARCADEBIT.hex` onto that drive. The yellow LED flashes while it copies.
3. Put the micro:bit in the ARCADE:BIT and switch on. The home screen appears.

Progress (stars) and one saved recording are kept in the micro:bit's memory. They
are lost if a different program is copied onto it.

### Connecting Jacdac modules

The lab runs the Jacdac bus on the micro:bit's **pin P12**: the ARCADE:BIT
configuration names this pin as its Jacdac connection.

- Plug a Jacdac cable into the ARCADE:BIT's Jacdac connection and into a module.
  Chain more modules from there, or use a Jacdac hub.
- Modules can be plugged in and unplugged at any time. A new module shows up in EXPLORE within about a second.
- Many modules power themselves from the bus. Motors, servos and LED rings need more
  current: use a Jacdac power module if they reset or flicker.
- To find which physical module is which, open it in EXPLORE and choose **MENU > Identify**: its LED blinks.

### Controls

| Button | What it does |
|---|---|
| D-pad | Move through lists, change values, switch tabs (LEFT/RIGHT) |
| A | Choose, start, confirm |
| B | Go back / close |
| MENU | Extra options for the current screen (every screen has some) |

The bottom line of each screen lists the buttons that work there.

### The home screen

Six tiles: **EXPLORE, LEARN, LOGGER, PRACTICE, LIBRARY, HELP**. The bottom line shows
how many real modules are connected, how many practice modules are running, and the
total number of lesson stars. MENU opens HELP + SETTINGS (sound on/off, reset progress).

### EXPLORE - see live modules

EXPLORE lists every connected module with its current reading. Practice modules are
marked with a small **P**. With no modules, press A to add a practice module.

Open a module with A. A sensor has four tabs (LEFT/RIGHT to switch):

- **SCENE**: a picture that reacts to the reading. A status label names what is
  happening (for example NIGHT / DUSK / DAY / BRIGHT SUN) and the value is shown top right.
- **GRAPH**: the last 15 seconds of the reading. A freezes the graph so you can look at it.
- **DATA**: the number, the raw value the module sent, its data format, readings per second and events.
- **INFO**: what the module is, its Jacdac service number and device id.

An output (LED, servo, buzzer, motor...) has a **CONTROL** tab instead: the D-pad and A
control the real module and the screen shows what it should be doing.

MENU in a module screen: jump to a tab, **Log this sensor** (opens the LOGGER with it),
**Identify**, open its **Lesson**, and for practice modules: auto wave, send an event,
remove.

### PRACTICE - virtual modules

Practice modules run inside the ARCADE:BIT and behave like real Jacdac modules: they
appear in EXPLORE, work in every lesson and can be recorded by the LOGGER. Use them
when there are not enough modules for every student, or to try a lesson at home.

- Turn them on or off in **PRACTICE** (A). Up to 8 at once.
- On a practice sensor, UP/DOWN change the reading and A switches an automatic wave on or off.
- Practice outputs show on screen exactly what a real one would do.

### LEARN - the course

LEARN starts with the **JACDAC BASICS** topics (what Jacdac is, connecting,
sensors and outputs, readings and units, streaming and sampling, events, graphs and
data, being a scientist). Each topic ends with a short check-up.

Then there is one **lesson for each module type**, grouped like the LIBRARY. A green
dot next to a lesson means that module is connected now (a real or practice one). Each lesson has these steps,
and each step unlocks the next:

1. **MEET IT**: the live scene, then what the module is and where it is used.
2. **TRY IT**: hands-on challenges, checked automatically from the live readings
   (for example: "Cover the sensor until the room turns to NIGHT").
   MENU lets you skip a challenge or add a practice module.
3. **HOW IT WORKS**: the science inside, a fun fact, and what the module sends over Jacdac.
4. **MEASURE** (sensors): record for a few seconds and make the reading change by a
   target amount, then read what the graph shows.
5. **QUIZ**: three questions; two right answers finish the lesson.

Every finished step earns a star. Output lessons have four steps (no MEASURE).

### LOGGER - record data

1. Choose up to 4 channels (CH1-CH4). Each one is a sensor reading. Sensors with
   several values (such as an accelerometer's x, y and z) list each value separately.
2. Choose the **RATE**: from 10 samples per second to one sample a minute.
3. Choose when to **STOP**: after 10 seconds up to 1 hour, or when memory is full.
   The setup screen shows how long the current rate can record (480 samples per channel).
4. **USB**: off, or send CSV lines live while recording.
5. Choose **START RECORDING**. A pauses and resumes; B asks whether to stop.

After recording, the **REVIEW** screen shows the graph. LEFT/RIGHT move a cursor and
show the time and value under it, UP/DOWN zoom, A switches the channel in focus.
MENU: **Statistics** (min, max, average, range for each channel), **Send CSV over USB**,
**Save to memory** (one recording survives switching off), **New recording**.
Open a saved recording from the setup screen with **OPEN SAVED RECORDING**.

### Copying data to a computer (CSV over USB)

1. Connect the micro:bit's USB cable to the computer while SENSOR:LAB is running.
2. Open a serial terminal at **115200 baud**, for example the MakeCode editor's
   "Show data device" console, the Arduino IDE Serial Monitor, or PuTTY.
3. Either turn USB on before recording (lines arrive live) or use
   **MENU > Send CSV over USB** after recording.
4. Copy the lines into a spreadsheet. The first line is the header, for example
   `time_s,Light level (%),Temperature (C)`, then one line per sample.

### LIBRARY

The 21 classroom module types the lab teaches (16 sensors and 5 outputs) and a few
system services (power module, hubs, other brains), grouped by topic: light and
colour, weather and air, water and soil, sound, motion and position, touch and
controls, body and health, lights and displays, sound makers, movers, and
advanced/system services. Other Jacdac modules still show up in EXPLORE as
"Service 0x..." with their raw data, but have no picture, graph or lesson. Open one with A to read what it does, its
reading format, events, registers and commands. A in the detail screen offers: open
the lesson, add a practice module, or open the connected module.

### HELP

Short help pages for controls, connecting Jacdac, practice modules, the logger and
USB, a page for teachers, sound on/off, reset progress and about.

### For teachers

- **Suggested path:** JACDAC BASICS topics 1-4; then the Light level, Temperature and
  Button lessons; then BASICS 5-8; then any other module.
- **Not enough modules?** Students can finish every lesson with PRACTICE modules,
  then share the real module in a group for the TRY IT and MEASURE steps.
- **Investigations with the LOGGER:** temperature of a cup of water as it cools
  (rate every 10 s, stop 30 min); light level at the window over a lesson (every min,
  1 hour); sound level of the class during group work; how fast a ball rolls past a
  distance sensor (10 per s, 30 s). Export the CSV and plot it in a spreadsheet.
- **Answers:** all lesson text and quiz answers are in Parts 2 and 3 of this manual.
- **Progress** is saved on each console. HELP > Reset all progress clears the stars
  for a new student.
