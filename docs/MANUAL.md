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

## Part 2 - Jacdac basics course

### 1. What is Jacdac?

- Jacdac is a plug-and-play system for connecting sensors and other modules to a computer brain - here, your ARCADE:BIT.
- Every module has its own tiny computer. It knows what it is and tells the brain: 'I am a light sensor!'. You do not have to install anything.
- Modules connect with one type of cable. You can chain modules one after another, or use a hub to connect many.
- The ARCADE:BIT is the BRAIN: it collects readings, shows them on screen and controls outputs.

**Check-up questions** (answer in bold):

- The brain in this lab is... - **the ARCADE:BIT** / the cable / the light sensor
- How does the brain know what a module is? - **The module tells it** / You type its name / It guesses

### 2. Connecting modules

- Plug a Jacdac cable into the ARCADE:BIT's Jacdac connector and into a module. Modules can be added or removed while the lab is running.
- Within a second, the new module appears in EXPLORE. Its little LED blinks to show it is alive.
- Many modules? Use a Jacdac hub or chain them. Each module gets a short name such as 'AB12' so you can tell them apart.
- Not sure which module is which? Open it in EXPLORE and choose IDENTIFY: the real module will flash its LED.
- No modules? Use PRACTICE modules: virtual sensors that live inside the ARCADE:BIT, so you can learn anywhere.

**Check-up questions** (answer in bold):

- How do you find which module is which? - **IDENTIFY makes it blink** / Shake it / Unplug everything
- Can you add modules while the lab runs? - **Yes** / No, restart first / Only on Fridays

### 3. Sensors and outputs

- SENSORS (inputs) measure the world: light, heat, distance, sound, movement...
- OUTPUTS (actuators) change the world: lights, buzzers, motors, screens.
- A smart system joins them: a sensor measures, the brain decides, an output acts. Example: dark -> turn on the lamp.
- This loop of INPUT -> PROCESS -> OUTPUT is how most machines and robots work.

**Check-up questions** (answer in bold):

- Which one is a sensor? - **Temperature** / Buzzer / Motor
- Input -> ? -> Output - **Process** / Battery / Cable

### 4. Readings and units

- A sensor's main number is called its READING. It is sent as a register (number 0x101) with a set format.
- Some readings have real units: degrees C, lux, cm, hPa. Others are ratios from 0 to 1, shown here as 0% to 100%.
- Some sensors send several numbers at once - an accelerometer sends x, y and z.
- Always check the unit! 25 means something very different in C, cm or %.

**Check-up questions** (answer in bold):

- The main number a sensor sends is its... - **reading** / password / colour
- An accelerometer sends how many numbers? - **3** / 1 / 0

### 5. Streaming and sampling

- Modules STREAM readings: they send a new number again and again, here about 10 times a second.
- Each number is a SAMPLE. How often you take samples is the SAMPLE RATE.
- Fast things (claps, button presses) need fast sampling. Slow things (temperature, plants growing) can be sampled every minute.
- Sampling too slowly can miss things - like taking one photo per hour of a football match!

**Check-up questions** (answer in bold):

- To catch a quick clap you need... - **fast sampling** / slow sampling / no sampling
- One measurement is called a... - **sample** / stream / cable

### 6. Events

- Some changes are EVENTS: a button DOWN, a shake, motion detected. The module sends a message the moment it happens.
- Events are great for things that happen suddenly. Readings are great for things that change smoothly.
- In EXPLORE, the latest events of a module are shown in its DATA tab.

**Check-up questions** (answer in bold):

- A button press is best sent as... - **an event** / a slow reading / a colour
- Temperature is best sent as... - **a reading** / an event / a picture

### 7. Graphs and data logging

- A graph shows how a reading changes over TIME. Time goes along the bottom (x axis), the value goes up the side (y axis).
- MIN is the lowest value, MAX the highest, AVERAGE the typical value. RANGE = MAX - MIN.
- The LOGGER records up to 4 sensors at once. You choose the sample rate and how long to record.
- After recording, move the cursor along the graph to read exact values, or send the data to a computer as CSV for a spreadsheet.

**Check-up questions** (answer in bold):

- Range equals... - **max - min** / max + min / average x 2
- Time is usually on the... - **x axis (bottom)** / y axis (side) / title

### 8. Be a scientist

- 1. ASK a question: 'Is it warmer near the window?'
- 2. PREDICT what will happen. 3. Plan a FAIR TEST: change only one thing at a time.
- 4. MEASURE with the logger. Repeat to check your results.
- 5. CONCLUDE: look at the graph and stats. Was your prediction right? What would you test next?

**Check-up questions** (answer in bold):

- A fair test changes... - **only one thing** / everything / nothing
- Before measuring you should... - **predict** / guess the answer later / unplug it

## Part 3 - Module lessons

Every module lesson has the same five steps. A step unlocks when the one before it is finished.

| Step | What the student does | How it is checked |
|---|---|---|
| 1 MEET IT | Reads what the module is and where it is used, next to a live picture | Reach the last page |
| 2 TRY IT | Does short hands-on challenges with the real (or practice) module | Checked automatically from the readings or events |
| 3 HOW IT WORKS | Learns the science inside, a fun fact, and what Jacdac sends | Reach the last page |
| 4 MEASURE | Records a short data log, then reads min, max, average and range | The recording must reach the target range |
| 5 QUIZ | Three multiple-choice questions | At least 2 of 3 correct |

Output modules (lights, buzzers, motors...) have no MEASURE step: their TRY IT challenges are done on the control panel.

### Light & colour

#### Light level

*Jacdac service `light-level` (0x17dc9a1c), reading in **%***

**What it is.** A light sensor measures how bright it is around it. It gives a number from 0% (totally dark) to 100% (very bright). The screen shows a room that turns from night to day as the light changes.

**How it works.** Inside is a photoresistor or a tiny LED used backwards. When light hits it, more electricity can flow. The module measures that flow and turns it into a number. It is a ratio, not an exact unit, so two sensors may not agree perfectly.

**Used for.** Street lamps that switch on at night. Phones that dim the screen in the dark. Garden lights. Plant growth experiments.

**Fun fact.** Your eye also adjusts to light: the pupil grows in the dark to let more light in.

**TRY IT challenges**

1. Cover the sensor with your hand until the room turns to NIGHT (under 20%).
1. Shine a torch or point it at a window to make DAY (over 70%).
1. Make the light change by at least 50 points.

**MEASURE (20 s, needs a range of 40 %).** Record 20 s while you slowly cover and uncover the sensor. *What it shows:* The line drops when you cover it and rises when light comes back. The steeper the line, the faster the light changed.

**QUIZ** (answer in bold): 

- What does 0% light mean? - **Completely dark** / Very bright / The sensor is broken
- A street lamp uses a light sensor to... - **switch on when it gets dark** / measure the temperature / count cars
- Light level is a ratio. That means... - **it compares, it is not an exact unit** / it is measured in metres / it never changes

#### Reflected light

*Jacdac service `reflected-light` (0x126c4cb2), reading in **%***

**What it is.** A reflected light sensor shines its own light down and measures how much bounces back. White surfaces reflect a lot, black surfaces reflect very little. Robots use it to follow a black line.

**How it works.** An infrared LED shines on the surface. A light sensor next to it measures the light that comes back. Close and shiny surfaces give high numbers; dark or far surfaces give low numbers.

**Used for.** Line-following robots. Counting objects on a conveyor belt. Detecting if a paper tray is empty.

**Fun fact.** Black looks black because it absorbs most of the light that hits it.

**TRY IT challenges**

1. Hold it over white paper (over 60%).
1. Hold it over something black (under 20%).
1. Slide it across a black line and back.

**MEASURE (20 s, needs a range of 40 %).** Slide the sensor slowly over black and white stripes for 20 s. *What it shows:* Every stripe makes a bump in the graph. Count the bumps to count the stripes!

**QUIZ** (answer in bold): 

- White paper reflects... - **a lot of light** / no light / only sound
- A line-following robot looks for... - **a dark line on a light floor** / loud noises / hot spots
- Where does the light come from? - **An LED on the module** / The Moon / The screen

#### Colour sensor

*Jacdac service `color` (0x1630d567), reading in **%** (red, green, blue)*

**What it is.** A colour sensor measures how much red, green and blue light comes from an object. Mixing those three numbers can describe almost any colour. The screen fills a paint pot with the colour it sees.

**How it works.** Tiny light sensors sit behind red, green and blue filters. Each one only measures its own colour. Together they give three numbers, just like the pixels on a screen.

**Used for.** Sorting sweets or recycling by colour. Matching paint colours. Robots that follow coloured paths.

**Fun fact.** Your eyes also have three kinds of colour cells: for red, green and blue.

**TRY IT challenges**

1. Show it something RED (red over 50%).
1. Show it something BLUE (blue over 50%).
1. Change the green amount by 30.

**MEASURE (20 s, needs a range of 30 %).** Show it 4 different coloured objects, 5 s each. *What it shows:* Each object makes the three lines jump to a new mix. A red object has a high red line and low green and blue.

**QUIZ** (answer in bold): 

- Which three colours does it measure? - **Red, green, blue** / Black, white, grey / Pink, yellow, cyan
- A white object gives... - **high red, green AND blue** / only red / zero for all
- Sorting machines use colour sensors to... - **separate items by colour** / weigh things / play music

### Weather & air

#### Temperature

*Jacdac service `temperature` (0x1421bac7), reading in **C***

**What it is.** A temperature sensor measures how hot or cold something is, in degrees Celsius (C). Water freezes at 0 C and a classroom is about 22 C. The screen shows a thermometer and a landscape from snowy to beach.

**How it works.** Many sensors use a thermistor: a part whose electrical resistance changes with heat. Others use a chip that measures how electrons move in silicon. The module turns that into degrees.

**Used for.** Weather stations. Fridges and ovens. Fever thermometers. Greenhouses. Keeping fish tanks warm.

**Fun fact.** The coldest temperature ever recorded on Earth was -89 C in Antarctica.

**TRY IT challenges**

1. Warm it up with your hands (over 28 C).
1. Change the temperature by at least 3 degrees.
1. Cool it down: blow on it or touch something cold (under 20 C).

**MEASURE (60 s, needs a range of 2 C).** Hold the sensor in your hand for 30 s, then let go for 30 s. *What it shows:* Temperature changes slowly: the curve rises gently and falls gently. This is called heat transfer.

**QUIZ** (answer in bold): 

- Water freezes at... - **0 C** / 100 C / 22 C
- Why does the reading change slowly? - **Heat takes time to move** / The sensor is lazy / Numbers are slow
- A thermistor changes its... - **resistance with heat** / colour with light / shape with sound

#### Humidity

*Jacdac service `humidity` (0x16c810b8), reading in **%***

**What it is.** A humidity sensor measures how much water vapour is in the air, as relative humidity (%RH). 30% feels dry, 50% is comfortable and 90% feels sticky and muggy.

**How it works.** A thin layer inside soaks up water vapour from the air. The more water it holds, the more electricity it stores (its capacitance). The chip measures that and reports %RH.

**Used for.** Weather forecasts. Museums protecting old paintings. Bathroom fans. Growing plants and mushrooms.

**Fun fact.** Warm air can hold much more water vapour than cold air. That is why humidity is 'relative'.

**TRY IT challenges**

1. Breathe gently on the sensor (over 70%).
1. Change the humidity by 10 points.
1. Wait for it to dry back down (under 60%).

**MEASURE (40 s, needs a range of 10 %).** Breathe on it 3 times during 40 s. *What it shows:* Each breath makes a quick peak, then the air slowly dries again. Your breath carries water vapour!

**QUIZ** (answer in bold): 

- Humidity measures... - **water vapour in the air** / wind speed / light
- Breathing on the sensor makes humidity... - **go up** / go down / stay the same
- Comfortable indoor humidity is about... - **50%** / 5% / 99%

### Water & soil

#### Soil moisture

*Jacdac service `soil-moisture` (0x1d4aa3b3), reading in **%***

**What it is.** A soil moisture sensor tells you how wet the soil is. Push its legs into a plant pot: dry soil gives a low number, wet soil a high number. The screen shows a plant that droops when thirsty.

**How it works.** Water lets electricity flow (and store charge) much better than dry soil. The sensor measures this between its two legs. More water = higher reading.

**Used for.** Automatic plant watering. Farms saving water. School garden projects.

**Fun fact.** Most house plants like soil that is damp but not soaking wet - too much water drowns roots.

**TRY IT challenges**

1. Hold it in the air or in dry soil (under 20%).
1. Put it in wet soil or touch it with wet fingers (over 50%).
1. Water the soil and watch it change by 40.

**MEASURE (60 s, needs a range of 30 %).** Put it in dry soil, then pour a little water and wait. *What it shows:* The reading jumps when water arrives, then slowly falls as the soil drains and dries.

**QUIZ** (answer in bold): 

- Dry soil gives a... - **low reading** / high reading / negative reading
- Why does wet soil read higher? - **Water lets electricity flow** / Water is hot / Soil is magnetic
- Automatic watering systems use it to... - **water only when needed** / count plants / measure sunlight

### Sound

#### Sound level

*Jacdac service `sound-level` (0x14ad1a5d), reading in **%***

**What it is.** A sound level sensor measures how loud it is around it, from 0% (silent) to 100% (very loud). On screen, a cat sleeps when it is quiet and wakes up when it is noisy!

**How it works.** A tiny microphone has a thin plate that vibrates with sound waves. The vibrations become a changing voltage. The module measures how big the vibrations are.

**Used for.** Noise meters in libraries and classrooms. Baby monitors. Clap-activated lights.

**Fun fact.** Sound travels through air at about 343 metres every second.

**TRY IT challenges**

1. Clap or shout to make it loud (over 60%).
1. Be very quiet (under 10%).
1. Make the sound change by 50.

**MEASURE (20 s, needs a range of 40 %).** Record 20 s: clap 5 times with silences in between. *What it shows:* Each clap is a tall, thin spike. Sounds are fast: they come and go in a moment.

**QUIZ** (answer in bold): 

- A microphone turns sound into... - **an electrical signal** / light / heat
- Clapping makes the graph show... - **sharp spikes** / a flat line / a slow curve
- A library noise meter warns when... - **it gets too loud** / it is too bright / it is too cold

### Motion & position

#### Distance

*Jacdac service `distance` (0x141a6b8a), reading in **cm***

**What it is.** A distance sensor measures how far away an object is, here in centimetres. The screen shows a car parking: it beeps faster as it gets closer to the wall.

**How it works.** Ultrasonic sensors send a sound pulse too high for us to hear and time its echo. Laser (time of flight) sensors do the same with light. Distance = speed x time / 2 (there and back).

**Used for.** Car parking sensors. Robot obstacle avoidance. Automatic doors and taps. Measuring water in tanks.

**Fun fact.** Bats and dolphins find their way using echoes, just like an ultrasonic sensor.

**TRY IT challenges**

1. Put your hand very close (under 10 cm).
1. Move your hand away (over 50 cm).
1. Move your hand back and forth by 40 cm.

**MEASURE (20 s, needs a range of 40 cm).** Slowly move your hand towards the sensor and away again, twice. *What it shows:* The graph shows your hand's path: a V shape each time you come close and go away.

**QUIZ** (answer in bold): 

- A parking sensor beeps faster when... - **the car is closer** / the car is faster / it is raining
- Why divide by 2? - **The pulse goes there AND back** / Sensors are lazy / To make it smaller
- Which animal uses echoes? - **Bat** / Cat / Snail

#### Motion (PIR)

*Jacdac service `motion` (0x1179a749), reading in **no unit***

**What it is.** A PIR motion sensor detects people or animals moving nearby. It says 1 when something moves and 0 when all is still. The screen shows an alarm that flashes when someone moves.

**How it works.** PIR means Passive InfraRed. Warm bodies give off infrared light. The sensor has two halves; when a warm body moves, one half sees more heat than the other, and it triggers.

**Used for.** Burglar alarms. Lights that switch on when you walk in. Wildlife cameras.

**Fun fact.** PIR sensors cannot see a person who stands perfectly still!

**TRY IT challenges**

1. Wave your hand in front of it to trigger MOTION.
1. Stay still until it goes back to 0.

**MEASURE (60 s, needs a range of 1 ).** Record a minute: walk past it 3 times. *What it shows:* The graph is a row of blocks: 1 while there is movement, 0 when still. This is a digital signal.

**QUIZ** (answer in bold): 

- PIR sensors detect... - **warm moving bodies** / sound / colours
- If you stand perfectly still it will... - **not detect you** / always detect you / beep
- The reading 1 means... - **motion detected** / 1 metre away / 1 degree

#### Accelerometer

*Jacdac service `accelerometer` (0x1f140409), reading in **g** (x, y, z)*

**What it is.** An accelerometer measures acceleration and tilt in three directions: x (left-right), y (forward-back) and z (up-down). Lying flat, z shows about 1 g - that is gravity! The screen shows a bubble spirit level.

**How it works.** A tiny weight sits on springs inside the chip. When you tilt or shake it, the weight moves and changes the electrical capacitance. Gravity always pulls the weight down, so it can tell which way is up.

**Used for.** Phones turning the screen. Step counters. Game controllers. Car airbags. Earthquake detectors.

**Fun fact.** 1 g is the pull of Earth's gravity. Astronauts feel about 3 g during launch.

**TRY IT challenges**

1. Tilt it to the right (x over 0.5 g).
1. Tilt it forwards or backwards (y under -0.5 g).
1. Shake it to trigger the SHAKE event.

**MEASURE (20 s, needs a range of 1 g).** Record 20 s while you tilt it left, right, then shake it. *What it shows:* Tilts give smooth hills; shaking gives a messy zig-zag. Gravity is always there, so z stays near 1 when flat.

**QUIZ** (answer in bold): 

- Lying flat, z reads about... - **1 g** / 0 g / 10 g
- How many directions does it measure? - **3** / 1 / 7
- Phones use it to... - **rotate the screen** / measure light / play music

#### Compass

*Jacdac service `compass` (0x15b7b9bf), reading in **deg***

**What it is.** A compass module tells you which way you are facing, as an angle: 0 = north, 90 = east, 180 = south, 270 = west.

**How it works.** It uses a magnetometer to feel Earth's magnetic field and an accelerometer to know which way is down. The chip combines them to calculate the heading.

**Used for.** Navigation in phones and cars. Robots finding their way. Hiking. Map apps.

**Fun fact.** Earth's magnetic north pole slowly moves - about 50 km every year.

**TRY IT challenges**

1. Turn around to change your heading by 90 degrees.
1. Face north (under 20 degrees).

**MEASURE (30 s, needs a range of 180 deg).** Turn slowly in a full circle for 30 s. *What it shows:* The heading climbs from 0 to 360, then jumps back to 0 - just like a clock going past midnight.

**QUIZ** (answer in bold): 

- 90 degrees means facing... - **east** / north / south
- A compass senses... - **Earth's magnetic field** / the Sun / sound
- Why does it jump from 359 to 0? - **A circle starts again** / It is broken / Gravity

#### Magnet sensor (Hall)

*Jacdac service `magnetic-field-level` (0x12fe180f), reading in **%***

**What it is.** A Hall effect sensor detects magnets. It gives a number from -100% to 100%: one magnetic pole (N) makes it positive, the other (S) negative, and no magnet gives about 0.

**How it works.** When current flows through a thin plate and a magnet comes near, the electrons are pushed to one side. This creates a small voltage (the Hall effect) that the module measures.

**Used for.** Door and window alarms. Bicycle speed sensors. Laptop lid sensors. Brushless motors.

**Fun fact.** The Hall effect was discovered by Edwin Hall in 1879, long before computers!

**TRY IT challenges**

1. Bring a magnet close (over 30%).
1. Flip the magnet to the other pole (under -30%).
1. Trigger the ACTIVE event twice.

**MEASURE (20 s, needs a range of 60 %).** Bring a magnet close, flip it, take it away - for 20 s. *What it shows:* One pole goes up, the other goes down. That tells you which side of the magnet is facing.

**QUIZ** (answer in bold): 

- A Hall sensor detects... - **magnets** / light / sound
- Flipping the magnet makes the reading... - **change sign (+/-)** / stay the same / turn blue
- A laptop uses one to know... - **when the lid is closed** / the battery colour / the time

### Touch & controls

#### Button

*Jacdac service `button` (0x1473a263), reading in **%***

**What it is.** A button is the simplest input: pressed or not pressed. Jacdac buttons also send EVENTS: Down when pressed, Up when released and Hold when kept down.

**How it works.** Pressing pushes two metal contacts together so electricity can flow. The module notices the change and sends an event straight away, so no press is missed.

**Used for.** Doorbells. Game controllers. Lift buttons. Emergency stop buttons.

**Fun fact.** Programs wait for button 'events' instead of checking all the time - it saves energy.

**TRY IT challenges**

1. Press the button 3 times.
1. Press and HOLD the button for a moment.
1. Hold it down (pressure over 50%).

**MEASURE (20 s, needs a range of 50 %).** Press the button in a rhythm for 20 s: short, short, long. *What it shows:* The graph shows square blocks: short presses are thin, long presses are wide.

**QUIZ** (answer in bold): 

- Which event comes first? - **Down** / Up / Hold
- Hold happens when you... - **keep it pressed** / press it fast / don't touch it
- Inside a button, pressing... - **connects two contacts** / makes light / heats it up

#### Slider / knob

*Jacdac service `potentiometer` (0x1f274746), reading in **%***

**What it is.** A potentiometer is a slider or a knob. It reports its position from 0% to 100%. On screen it works like a volume control.

**How it works.** Inside is a strip of resistive material. A metal wiper slides along it. The voltage at the wiper changes smoothly with position, and the module measures that voltage.

**Used for.** Volume knobs. Light dimmers. Joysticks. Mixing desks.

**Fun fact.** 'Pot' is short for potentiometer - DJs call their knobs 'pots'.

**TRY IT challenges**

1. Move it all the way to 0%.
1. Move it all the way to 100%.
1. Sweep it back and forth.

**MEASURE (20 s, needs a range of 80 %).** Move the slider slowly from one end to the other and back. *What it shows:* A slow, steady move gives a straight sloped line. Fast moves give steep lines.

**QUIZ** (answer in bold): 

- A potentiometer measures... - **position** / temperature / light
- Half way gives about... - **50%** / 0% / 100%
- Which uses a potentiometer? - **A volume knob** / A doorbell / A thermometer

#### Rotary encoder

*Jacdac service `rotary-encoder` (0x10fa29c9), reading in **clicks***

**What it is.** A rotary encoder is a knob that turns forever in both directions. It counts clicks: turning right adds, turning left subtracts.

**How it works.** Two switches inside open and close in turn as the knob rotates. The order they change in tells the direction; each change is one click.

**Used for.** Car radio volume knobs. 3D printer menus. Microwave timers. Computer mouse wheels.

**Fun fact.** A mouse scroll wheel is a rotary encoder!

**TRY IT challenges**

1. Turn it right by 5 clicks or more.
1. Turn it left past -5.
1. Turn it back and forth by 10 clicks.

**MEASURE (20 s, needs a range of 10 clicks).** Turn it right 10 clicks, then left 10 clicks. *What it shows:* Each click is a small step - the graph looks like a staircase going up then down.

**QUIZ** (answer in bold): 

- Turning left makes the count... - **go down** / go up / stay still
- Does a rotary encoder have an end stop? - **No, it turns forever** / Yes, at 100 / Yes, at 0
- Which is an encoder? - **A mouse scroll wheel** / A light bulb / A speaker

### Body & health

#### Heart rate

*Jacdac service `heart-rate` (0x166c6dc4), reading in **bpm***

**What it is.** A heart rate sensor counts heartbeats per minute (bpm). Resting, most children are about 70-100 bpm. Exercise makes it go up.

**How it works.** A green or red LED shines into your finger. Each heartbeat pushes more blood through, which absorbs a little more light. The sensor sees tiny changes and counts the beats.

**Used for.** Fitness watches. Hospitals. Sports training. Health research.

**Fun fact.** A hummingbird's heart can beat over 1200 times per minute!

**TRY IT challenges**

1. Hold your finger still on the sensor until it reads your heart rate.
1. Do 10 star jumps and measure again (change by 10 bpm).

**MEASURE (60 s, needs a range of 10 bpm).** Measure resting, do 20 star jumps, then measure again. *What it shows:* Exercise makes your heart beat faster to carry more oxygen to your muscles. It slowly calms down after.

**QUIZ** (answer in bold): 

- bpm means... - **beats per minute** / blood per metre / breaths per morning
- After exercise, heart rate... - **goes up** / goes down / stops
- The sensor uses... - **light shining into skin** / sound / a magnet

### Lights & displays

#### LED ring / RGB LEDs

*Jacdac service `led` (0x1609d4f0), output*

**What it is.** An RGB LED module has coloured lights. You can choose any colour by mixing red, green and blue, and set the brightness. Use UP/DOWN to pick a colour and A to send it.

**How it works.** Each LED contains three tiny lights: red, green and blue. Changing how strong each one is mixes a colour, just like screen pixels. The brain sends the colours as numbers over Jacdac.

**Used for.** Traffic and status lights. Decorations. Room lighting. Showing data as colours.

**Fun fact.** Red + green light makes yellow! Light mixes differently from paint.

**TRY IT challenges**

1. Send 3 different colours.
1. Change the brightness twice.
1. Make a rainbow (press B... see controls).

**QUIZ** (answer in bold): 

- Red + green light makes... - **yellow** / brown / blue
- RGB stands for... - **red, green, blue** / really great bulb / round glowing ball
- Each colour is sent as... - **numbers** / sounds / smells

#### Traffic light

*Jacdac service `traffic-light` (0x15c38d9b), output*

**What it is.** A mini traffic light with red, yellow and green LEDs. You can switch each light or run the full traffic sequence.

**How it works.** Each colour is a separate LED. The brain sends on/off values for red, yellow and green. A program decides the order and timing.

**Used for.** Road crossings. Railway signals. Teaching sequences and timing in code.

**Fun fact.** The first electric traffic light was installed in 1914 in Cleveland, USA.

**TRY IT challenges**

1. Switch on RED.
1. Switch on GREEN.
1. Run a full traffic sequence.

**QUIZ** (answer in bold): 

- Red means... - **stop** / go / speed up
- A traffic sequence is an example of... - **an algorithm** / a sensor / a battery
- Which colour comes between green and red? - **Yellow** / Blue / Purple

### Sound makers

#### Buzzer

*Jacdac service `buzzer` (0x1b57b1d7), output*

**What it is.** A buzzer plays tones and notes. Use LEFT/RIGHT to choose a note on the piano and A to play it.

**How it works.** A buzzer vibrates a thin disc back and forth. The number of vibrations per second is the frequency (Hz): more vibrations = higher pitch.

**Used for.** Alarms. Timers. Game sounds. Door chimes.

**Fun fact.** The note A above middle C vibrates 440 times every second (440 Hz).

**TRY IT challenges**

1. Play 5 notes.
1. Play a note higher than 800 Hz.
1. Play a tune (MENU > Play tune).

**QUIZ** (answer in bold): 

- Higher frequency sounds... - **higher** / lower / quieter
- Frequency is measured in... - **hertz (Hz)** / metres / grams
- Middle A is... - **440 Hz** / 4 Hz / 44,000 Hz

### Movers

#### Servo

*Jacdac service `servo` (0x12fc9103), output*

**What it is.** A servo is a motor that turns to an exact angle and holds it, usually from -90 to 90 degrees. Use UP/DOWN to set the angle.

**How it works.** Inside is a motor, gears and a position sensor. It compares where it is with where it should be, and moves until they match. This is called feedback control.

**Used for.** Robot arms. Steering in RC cars. Opening flaps and doors. Animatronic faces.

**Fun fact.** Servos are used to move the eyes and mouths of theme park robots.

**TRY IT challenges**

1. Turn the servo fully left.
1. Turn the servo fully right.
1. Move it to 5 different angles.

**QUIZ** (answer in bold): 

- A servo moves to... - **an exact angle** / any speed forever / nowhere
- Feedback control means it... - **checks its position and corrects** / plays music / uses solar power
- Robot arms use servos to... - **move joints** / measure light / smell

#### Motor

*Jacdac service `motor` (0x17004cd8), output*

**What it is.** A DC motor spins. You can set its speed and direction from -100% (full reverse) to 100% (full forward).

**How it works.** Electricity through coils makes a magnetic field that pushes against magnets, so the shaft spins. Reversing the current reverses the direction.

**Used for.** Fans. Toy cars. Drills. Electric bikes. Conveyor belts.

**Fun fact.** Electric motors and generators are the same idea: spin a motor and it makes electricity!

**TRY IT challenges**

1. Run the motor forward.
1. Run it in reverse.
1. Stop it.

**QUIZ** (answer in bold): 

- Negative speed means... - **reverse** / faster / stop forever
- Motors work using... - **magnetism** / sound / water
- Reversing the current makes it... - **spin the other way** / explode / stop forever

## Part 4 - Module types

The LIBRARY on the console lists these 33 service types: the 21 classroom modules and a few system services. Modules marked *System / advanced* are used by Jacdac itself; the lab recognises them but has no lesson for them. Other Jacdac modules still appear in EXPLORE as "Service 0x..." with their raw data.

| Service | ID | Kind | Reading | Events | Description |
|---|---|---|---|---|---|
| Colour sensor | 0x1630d567 | Sensor (several values) | `u0.16 u0.16 u0.16` % | - | A colour sensor measures how much red, green and blue light comes from an object. Mixing those three numbers can describe almost any colour. The screen fills a paint pot with the colour it sees. |
| Light level | 0x17dc9a1c | Sensor | `u0.16` % | - | A light sensor measures how bright it is around it. It gives a number from 0% (totally dark) to 100% (very bright). The screen shows a room that turns from night to day as the light changes. |
| Reflected light | 0x126c4cb2 | Sensor | `u0.16` % | - | A reflected light sensor shines its own light down and measures how much bounces back. White surfaces reflect a lot, black surfaces reflect very little. Robots use it to follow a black line. |
| Humidity | 0x16c810b8 | Sensor | `u22.10` % | - | A humidity sensor measures how much water vapour is in the air, as relative humidity (%RH). 30% feels dry, 50% is comfortable and 90% feels sticky and muggy. |
| Temperature | 0x1421bac7 | Sensor | `i22.10` C | - | A temperature sensor measures how hot or cold something is, in degrees Celsius (C). Water freezes at 0 C and a classroom is about 22 C. The screen shows a thermometer and a landscape from snowy to beach. |
| Soil moisture | 0x1d4aa3b3 | Sensor | `u0.16` % | - | A soil moisture sensor tells you how wet the soil is. Push its legs into a plant pot: dry soil gives a low number, wet soil a high number. The screen shows a plant that droops when thirsty. |
| Sound level | 0x14ad1a5d | Sensor | `u0.16` % | Loud, Quiet | A sound level sensor measures how loud it is around it, from 0% (silent) to 100% (very loud). On screen, a cat sleeps when it is quiet and wakes up when it is noisy! |
| Accelerometer | 0x1f140409 | Sensor (several values) | `i12.20 i12.20 i12.20` g | Tilt Up, Tilt Down, Tilt Left, Tilt Right, Face Up, Face Down, Freefall, Shake, Force2g, Force3g, Force6g, Force8g | An accelerometer measures acceleration and tilt in three directions: x (left-right), y (forward-back) and z (up-down). Lying flat, z shows about 1 g - that is gravity! The screen shows a bubble spirit level. |
| Compass | 0x15b7b9bf | Sensor | `u16.16` deg | - | A compass module tells you which way you are facing, as an angle: 0 = north, 90 = east, 180 = south, 270 = west. |
| Distance | 0x141a6b8a | Sensor | `u16.16` cm | - | A distance sensor measures how far away an object is, here in centimetres. The screen shows a car parking: it beeps faster as it gets closer to the wall. |
| Magnet sensor (Hall) | 0x12fe180f | Sensor | `i1.15` % | Active, Inactive | A Hall effect sensor detects magnets. It gives a number from -100% to 100%: one magnetic pole (N) makes it positive, the other (S) negative, and no magnet gives about 0. |
| Motion (PIR) | 0x1179a749 | Sensor | `u8` | Movement | A PIR motion sensor detects people or animals moving nearby. It says 1 when something moves and 0 when all is still. The screen shows an alarm that flashes when someone moves. |
| Button | 0x1473a263 | Sensor | `u0.16` % | Down, Up, Hold | A button is the simplest input: pressed or not pressed. Jacdac buttons also send EVENTS: Down when pressed, Up when released and Hold when kept down. |
| Rotary encoder | 0x10fa29c9 | Sensor | `i32` clicks | - | A rotary encoder is a knob that turns forever in both directions. It counts clicks: turning right adds, turning left subtracts. |
| Slider / knob | 0x1f274746 | Sensor | `u0.16` % | - | A potentiometer is a slider or a knob. It reports its position from 0% to 100%. On screen it works like a volume control. |
| Heart rate | 0x166c6dc4 | Sensor | `u16.16` bpm | - | A heart rate sensor counts heartbeats per minute (bpm). Resting, most children are about 70-100 bpm. Exercise makes it go up. |
| LED ring / RGB LEDs | 0x1609d4f0 | Output | - | - | An RGB LED module has coloured lights. You can choose any colour by mixing red, green and blue, and set the brightness. Use UP/DOWN to pick a colour and A to send it. |
| Traffic light | 0x15c38d9b | Output | - | - | A mini traffic light with red, yellow and green LEDs. You can switch each light or run the full traffic sequence. |
| Buzzer | 0x1b57b1d7 | Output | - | - | A buzzer plays tones and notes. Use LEFT/RIGHT to choose a note on the piano and A to play it. |
| Motor | 0x17004cd8 | Output | - | - | A DC motor spins. You can set its speed and direction from -100% (full reverse) to 100% (full forward). |
| Servo | 0x12fc9103 | Output | - | - | A servo is a motor that turns to an exact angle and holds it, usually from -90 to 90 degrees. Use UP/DOWN to set the angle. |
| Bootloader | 0x1ffa9948 | System / advanced | - | - | Lets a module receive new firmware (updates). |
| Bridge | 0x1fe5b46f | System / advanced | - | - | Joins two Jacdac buses together. |
| Dashboard | 0x1be59107 | System / advanced | - | - | A device that shows a dashboard of other modules. |
| Infrastructure | 0x1e1589eb | System / advanced | - | - | Marks a device that is part of the bus itself (hub, bridge). |
| Logger | 0x12dc1fca | System / advanced | - | - | Sends debug messages from modules. |
| Power module | 0x1fa4c95a | System / advanced | `u16` mA | Power Status Changed | Jacdac power module: feeds the bus so motors, servos and LED rings get enough current. |
| Power supply | 0x1f40375f | System / advanced | - | - | A power supply that can be switched and set. |
| Proxy | 0x16f19949 | System / advanced | - | - | A device that only passes Jacdac packets on (no program of its own). |
| Role manager | 0x1e4b7e66 | System / advanced | - | Change | Matches the roles in a program to the modules on the bus. |
| Settings | 0x1107dc4a | System / advanced | - | Change | Stores settings on a module. |
| Unique brain | 0x103c4ee5 | System / advanced | - | - | Marks the one main brain on the bus. |
| Usb bridge | 0x18f61a4a | System / advanced | - | - | Connects the bus to a computer over USB. |
