# SENSOR:LAB manual

SENSOR:LAB turns the Cytron ARCADE:BIT into a classroom sensor lab. Students plug in
Jacdac modules, see each reading as a picture that changes (a room that turns from
day to night, a plant that wilts, a car that parks), watch the numbers on a live
graph, record data, and work through a lesson for every type of module.

This manual has four parts:

1. **Using SENSOR:LAB**: setting up, controls, every screen, the data logger, USB export and a guide for teachers.
2. **Jacdac basics course**: the 8 short topics in LEARN, with the check-up answers.
3. **Module lessons**: every lesson as it appears on the console, with the TRY IT challenges, the MEASURE task and the quiz answers.
4. **Every Jacdac service**: the full list of module types the lab recognises.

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

Every Jacdac module type the lab recognises (116 services), grouped by topic: light
and colour, weather and air, water and soil, sound, motion and position, touch and
controls, body and health, electricity and time, lights and displays, sound makers,
movers, and advanced/system services. Open one with A to read what it does, its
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

#### Illuminance (lux)

*Jacdac service `illuminance` (0x1e6ecaf2), reading in **lux***

**What it is.** An illuminance sensor measures light in lux, a real scientific unit. A dark room is about 1 lux, a classroom about 300 lux and a sunny day over 10,000 lux.

**How it works.** A special photodiode is filtered so it sees light the way the human eye does. The chip counts how much light arrives on each square metre and reports it in lux.

**Used for.** Checking if a classroom is bright enough for reading. Photography light meters. Greenhouses. Saving energy in offices.

**Fun fact.** Full sunlight can be 100,000 lux, a thousand times brighter than a classroom!

**TRY IT challenges**

1. Make it darker than 20 lux (cover it).
1. Find a spot brighter than 300 lux (classroom light).
1. Change the light by 200 lux or more.

**MEASURE (30 s, needs a range of 150 lux).** Walk around the room for 30 s: near the window, the door, under a desk. *What it shows:* Each place has a different light level. The graph shows where the brightest and darkest spots are.

**QUIZ** (answer in bold): 

- What unit does this sensor use? - **lux** / metres / degrees
- Which is the brightest? - **Sunny day outside** / Classroom / Bedroom at night
- About how much light does a classroom need? - **300 lux** / 3 lux / 30,000 lux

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

#### UV index

*Jacdac service `uv-index` (0x1f6e0d90), reading in **UVI***

**What it is.** Ultraviolet (UV) light comes from the Sun. We cannot see it, but it can burn skin. The UV index tells you how strong it is: 0-2 low, 3-5 moderate, 6-7 high, 8+ very high.

**How it works.** A UV photodiode only reacts to ultraviolet light, not to normal visible light. The module converts its signal into the standard UV index used in weather reports.

**Used for.** Weather stations. Sunburn warning badges. Testing sunglasses and sunscreen.

**Fun fact.** You can get sunburnt on a cloudy day: up to 80% of UV passes through clouds.

**TRY IT challenges**

1. Take it outside or to a sunny window (UV over 2).
1. Put it in the shade or indoors (UV under 1).
1. Change the UV index by 2.

**MEASURE (30 s, needs a range of 1 UVI).** Record 30 s, moving between shade and sunlight. *What it shows:* UV drops a lot in shade. That is why hats and trees protect us.

**QUIZ** (answer in bold): 

- Can we see UV light? - **No** / Yes, it is purple / Only at night
- A UV index of 9 means... - **very high, use sun protection** / totally safe / it is night
- UV light comes mainly from... - **the Sun** / light bulbs / the Moon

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

#### Air pressure

*Jacdac service `air-pressure` (0x1e117cea), reading in **hPa***

**What it is.** Air pressure is the weight of all the air above you pushing down. It is measured in hectopascals (hPa). Normal pressure at sea level is about 1013 hPa. Falling pressure often means rain is coming.

**How it works.** A tiny chamber has a thin flexible wall. When air pressure changes, the wall bends a little. The chip measures the bending and converts it to hPa.

**Used for.** Weather forecasting. Measuring height in drones and phones. Airplane altimeters.

**Fun fact.** Air pressure drops about 12 hPa for every 100 m you climb. You can measure stairs with it!

**TRY IT challenges**

1. Lift the sensor high, then low, to change the pressure by 0.3 hPa.
1. Read the pressure in your room (it should be over 900 hPa).

**MEASURE (30 s, needs a range of 0.3 hPa).** Carry the sensor up and down stairs, or raise it from floor to ceiling, for 30 s. *What it shows:* Higher up there is less air above you, so the pressure goes down a tiny bit.

**QUIZ** (answer in bold): 

- Normal sea level pressure is about... - **1013 hPa** / 13 hPa / 1,000,000 hPa
- Higher up a mountain, pressure is... - **lower** / higher / the same
- Falling pressure often means... - **rain is coming** / it will be sunny / it is night

#### Rain gauge

*Jacdac service `rain-gauge` (0x13734c95), reading in **mm***

**What it is.** A rain gauge measures how much rain has fallen, in millimetres (mm). 1 mm of rain means the water would be 1 mm deep on flat ground.

**How it works.** Rain falls into a funnel and fills a tiny see-saw bucket. When it is full it tips over, empties, and a magnet clicks a switch. Each tip is a fixed amount of rain, so counting tips gives the total.

**Used for.** Weather stations. Farmers deciding when to water. Flood warnings.

**Fun fact.** The wettest places on Earth get more than 11,000 mm of rain in a year!

**TRY IT challenges**

1. Slowly pour a little water in the funnel (0.5 mm or more).

**MEASURE (60 s, needs a range of 0.5 mm).** Pour water slowly into the gauge for one minute. *What it shows:* The total only goes up: a rain gauge adds up rain over time (it accumulates).

**QUIZ** (answer in bold): 

- Rain is measured in... - **millimetres** / litres per second / degrees
- The tipping bucket counts... - **how many times it tips** / the colour of rain / the wind
- Can the rain total go down? - **No, it only adds up** / Yes, when it is sunny / Only at night

#### Wind speed

*Jacdac service `wind-speed` (0x1b591bbf), reading in **m/s***

**What it is.** A wind speed sensor (an anemometer) measures how fast the air moves, in metres per second. A light breeze is about 3 m/s; a storm can be over 25 m/s.

**How it works.** Cups catch the wind and spin. The faster the wind, the faster they spin. A magnet passes a sensor once per turn, and counting turns per second gives the speed.

**Used for.** Weather stations. Deciding if it is safe to use a crane or fly a drone. Choosing places for wind turbines.

**Fun fact.** The fastest wind gust ever measured was 113 m/s (408 km/h) in Australia.

**TRY IT challenges**

1. Blow on the cups or use a fan (over 2 m/s).
1. Change the wind speed by 3 m/s.

**MEASURE (30 s, needs a range of 2 m/s).** Blow or fan the sensor for 30 s: soft, then strong, then stop. *What it shows:* The faster you blow, the higher the line. When you stop it slowly falls as the cups slow down.

**QUIZ** (answer in bold): 

- An anemometer measures... - **wind speed** / rain / temperature
- Faster wind makes the cups spin... - **faster** / slower / backwards
- Wind speed here is in... - **metres per second** / kilograms / lux

#### Wind direction

*Jacdac service `wind-direction` (0x186be92b), reading in **deg***

**What it is.** A wind vane shows where the wind comes from, as an angle: 0 = north, 90 = east, 180 = south, 270 = west.

**How it works.** A tail fin always turns to point away from the wind. Its angle is measured with magnets or switches inside the base.

**Used for.** Weather stations. Airports (windsocks). Sailing. Spreading seeds or smoke safely.

**Fun fact.** A 'westerly' wind comes FROM the west, it does not blow towards it.

**TRY IT challenges**

1. Turn the vane by at least 90 degrees.

**MEASURE (30 s, needs a range of 90 deg).** Slowly turn the vane all the way around in 30 s. *What it shows:* The angle climbs from 0 to 360, then jumps back to 0 because a circle starts again.

**QUIZ** (answer in bold): 

- 0 degrees means wind from the... - **north** / south / ground
- 90 degrees is... - **east** / west / up
- A west wind comes... - **from the west** / towards the west / from the sky

#### CO2 (air quality)

*Jacdac service `e-co2` (0x169c9dc6), reading in **ppm***

**What it is.** This sensor estimates how much carbon dioxide (CO2) is in the air, in parts per million (ppm). Fresh outside air is about 420 ppm. A full classroom with closed windows can go over 1500 ppm, which makes people sleepy.

**How it works.** The chip heats a tiny metal-oxide layer and measures how gases change its resistance. From that it calculates an 'equivalent CO2' value. We breathe out CO2, so more people means more CO2.

**Used for.** Classroom air monitors. Smart ventilation. Greenhouses (plants use CO2).

**Fun fact.** You breathe out about 1 kg of CO2 every day.

**TRY IT challenges**

1. Breathe near the sensor to raise CO2 above 600 ppm.
1. Change the CO2 level by 200 ppm.

**MEASURE (60 s, needs a range of 100 ppm).** Record a minute while you breathe near it, then open a window or move away. *What it shows:* Breathing raises the CO2; fresh air brings it down. Good ventilation keeps a class awake!

**QUIZ** (answer in bold): 

- Fresh outdoor air has about... - **420 ppm CO2** / 5 ppm CO2 / 50,000 ppm CO2
- High CO2 in a classroom can make you... - **sleepy** / taller / hungry for sweets
- How do we lower CO2 indoors? - **Open a window** / Turn on lights / Close the door

#### TVOC (air pollution)

*Jacdac service `tvoc` (0x12a5b597), reading in **ppb***

**What it is.** TVOC means Total Volatile Organic Compounds: gases from paint, glue, perfume, cleaning sprays and cooking. Measured in parts per billion (ppb). Under 220 ppb is good.

**How it works.** A heated metal-oxide layer reacts with these gases and its resistance changes. The chip turns this change into a ppb value.

**Used for.** Indoor air monitors. Checking a room after painting. Smart air purifiers.

**Fun fact.** The 'new car smell' is mostly VOCs coming out of plastics and glue.

**TRY IT challenges**

1. Bring a marker pen or hand sanitiser near it (over 300 ppb).
1. Change the TVOC by 100 ppb.

**MEASURE (60 s, needs a range of 100 ppb).** Open a marker pen near the sensor, then take it away. *What it shows:* The reading jumps when the gas arrives and slowly drops as the air clears.

**QUIZ** (answer in bold): 

- VOCs can come from... - **paint and glue** / pure water / sunlight
- ppb means... - **parts per billion** / people per building / power per battery
- A good indoor TVOC level is... - **under 220 ppb** / over 5000 ppb / exactly 1000 ppb

#### Air quality index

*Jacdac service `air-quality-index` (0x14ac6ed6), reading in **AQI***

**What it is.** The Air Quality Index (AQI) is one simple number for how clean the air is: 0-50 good, 51-100 moderate, 101-150 unhealthy for sensitive people, over 150 unhealthy.

**How it works.** The sensor measures pollution such as gases or tiny dust particles and converts it to the AQI scale used in weather apps.

**Used for.** Pollution warnings. Deciding when to exercise outside. Air purifiers.

**Fun fact.** Tiny particles called PM2.5 are 30 times thinner than a human hair.

**TRY IT challenges**

1. Watch the AQI change by 10 (try near a kitchen or open window).

**MEASURE (60 s, needs a range of 10 AQI).** Record a minute in two places (inside and by a window). *What it shows:* Different places have different air. Compare the two parts of your graph.

**QUIZ** (answer in bold): 

- An AQI of 30 is... - **good** / very unhealthy / impossible
- Higher AQI means... - **more pollution** / cleaner air / more sunshine
- AQI combines measurements into... - **one simple number** / a colour photo / a sound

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

#### Water level

*Jacdac service `water-level` (0x147b62ed), reading in **%***

**What it is.** A water level sensor tells you how high the water is in a container, from 0% (empty) to 100% (full). The screen shows a tank filling up.

**How it works.** Metal strips go into the water. The higher the water, the more strips are covered and the more electricity flows between them.

**Used for.** Water tanks. Flood alarms. Pet water bowls. Washing machines.

**Fun fact.** Some rivers have level sensors that send flood warnings to phones.

**TRY IT challenges**

1. Dip the sensor half way into a cup of water (over 50%).
1. Take it out (under 10%).

**MEASURE (30 s, needs a range of 40 %).** Slowly lower the sensor into water, then lift it out. *What it shows:* The graph looks like a hill: up as it goes in, down as it comes out.

**QUIZ** (answer in bold): 

- 0% means the sensor is... - **not in water** / fully under water / broken
- More water covering the strips means... - **a higher reading** / a lower reading / no change
- A flood alarm uses it to... - **warn when water is high** / make tea / count fish

#### pH (acidity)

*Jacdac service `acidity` (0x1e9778c5), reading in **pH***

**What it is.** A pH probe measures how acidic or alkaline a liquid is. pH 7 is neutral (pure water). Below 7 is acidic (lemon juice is about 2). Above 7 is alkaline (soap is about 10).

**How it works.** The glass bulb of the probe lets hydrogen ions create a tiny voltage. More acid means more hydrogen ions and a different voltage. The module turns this voltage into pH.

**Used for.** Swimming pools. Fish tanks. Farming soil tests. Making food and medicine.

**Fun fact.** Your stomach acid is about pH 1.5 - strong enough to dissolve some metals!

**TRY IT challenges**

1. Dip it in lemon juice or vinegar (under pH 5).
1. Rinse, then dip in soapy water (over pH 8).
1. Change the pH by 3.

**MEASURE (60 s, needs a range of 3 pH).** Test water, then vinegar, then soapy water (rinse between). *What it shows:* Each liquid gives its own steady level. The flat parts of the graph are your readings.

**QUIZ** (answer in bold): 

- pH 7 is... - **neutral** / very acidic / very alkaline
- Lemon juice is... - **acidic** / alkaline / neutral
- Why rinse the probe between tests? - **So liquids don't mix** / To charge it / To make it cold

#### Conductivity

*Jacdac service `electrical-conductivity` (0x1f1f7277), reading in **uS/cm***

**What it is.** Conductivity tells how easily electricity flows through water. Pure water hardly conducts; salty water conducts well. It is measured in microsiemens per cm (uS/cm).

**How it works.** Two electrodes send a small alternating current through the water. Dissolved salts carry the current. More salt = more current = higher reading.

**Used for.** Checking drinking water. Hydroponic farming nutrients. Finding sea water in rivers.

**Fun fact.** Sea water is about 50,000 uS/cm, while rain water is only about 10 uS/cm.

**TRY IT challenges**

1. Dip it in tap water (over 200 uS/cm).
1. Add a pinch of salt and stir to change it by 300.

**MEASURE (60 s, needs a range of 300 uS/cm).** Measure water, then add salt one pinch at a time. *What it shows:* Every pinch makes the line step up. More dissolved salt = better conductor.

**QUIZ** (answer in bold): 

- Salty water conducts electricity... - **better than pure water** / worse than pure water / not at all
- What carries the current in water? - **Dissolved salts** / Air bubbles / Light
- Hydroponic farmers use it to check... - **plant nutrients** / wind / noise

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

#### Gyroscope

*Jacdac service `gyroscope` (0x1e1b06f2), reading in **deg/s** (x, y, z)*

**What it is.** A gyroscope measures how fast something is spinning, in degrees per second, around three axes. Still = 0. Spinning fast = a big number.

**How it works.** A tiny vibrating structure inside the chip is pushed sideways when it rotates (the Coriolis effect). The chip measures that push to find the rotation speed.

**Used for.** Drones staying level. Phone VR and games. Self-balancing scooters. Camera stabilisers.

**Fun fact.** A drone checks its gyroscope hundreds of times every second to stay in the air.

**TRY IT challenges**

1. Spin it on the table (z over 90 deg/s).
1. Rock it to change x by 100.

**MEASURE (20 s, needs a range of 100 deg/s).** Twist it left and right 5 times in 20 s. *What it shows:* Spinning one way makes positive values, the other way negative. Still = 0.

**QUIZ** (answer in bold): 

- A gyroscope measures... - **rotation speed** / temperature / distance
- When it is still, the reading is... - **about 0** / about 1000 / always 360
- Drones use it to... - **stay level** / count rain / see colours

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

#### Magnetometer

*Jacdac service `magnetometer` (0x13029088), reading in **uT** (x, y, z)*

**What it is.** A magnetometer measures magnetic fields in three directions, in microtesla (uT). Earth's own field is about 50 uT. A fridge magnet nearby gives a much bigger number.

**How it works.** Special materials in the chip change their resistance when a magnetic field passes through them. Measuring three directions shows both strength and direction.

**Used for.** Digital compasses. Finding metal pipes in walls. Detecting cars in parking spaces.

**Fun fact.** Some birds can sense Earth's magnetic field to find their way when migrating.

**TRY IT challenges**

1. Bring a magnet close to change x by 30 uT.
1. Turn the magnet around to change z by 30.

**MEASURE (20 s, needs a range of 30 uT).** Move a magnet towards it and away 3 times. *What it shows:* The field gets much stronger close up - it falls off very quickly with distance.

**QUIZ** (answer in bold): 

- Earth's magnetic field is about... - **50 uT** / 50,000 uT / 0 uT
- A magnet close by makes the reading... - **much bigger** / zero / negative only
- Magnetometers help phones act as a... - **compass** / thermometer / microphone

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

#### Rotation speed (RPM)

*Jacdac service `rotations-per-minute` (0x19f8e291), reading in **rpm***

**What it is.** This sensor measures how fast something spins, in rotations per minute (RPM). A washing machine can spin at 1200 rpm; a bike wheel at about 200 rpm.

**How it works.** A magnet or a mark on the wheel passes a sensor once per turn. The module times the turns and calculates how many would happen in one minute.

**Used for.** Car rev counters. Bike computers. Fans and motors. Wind turbines.

**Fun fact.** Some computer hard drives spin at 15,000 rpm!

**TRY IT challenges**

1. Spin the wheel (over 30 rpm).
1. Speed up and slow down by 50 rpm.

**MEASURE (30 s, needs a range of 50 rpm).** Spin the wheel faster and faster, then let it stop. *What it shows:* You can see the wheel speed up and then slowly slow down because of friction.

**QUIZ** (answer in bold): 

- RPM means... - **rotations per minute** / really powerful motor / rain per month
- 60 rpm is how many turns per second? - **1** / 60 / 3600
- Bike computers use it to find... - **speed** / temperature / height

#### Position (x, y)

*Jacdac service `planar-position` (0x1dc37f55), reading in **mm** (x, y)*

**What it is.** A planar position sensor reports where something is on a flat surface, as x and y in millimetres - like coordinates on a map.

**How it works.** Optical mouse sensors photograph the surface many times per second and compare pictures to see how far they moved. Adding up the moves gives the position.

**Used for.** Computer mice. Robot position tracking. Drawing machines.

**Fun fact.** An optical mouse takes thousands of tiny photos every second.

**TRY IT challenges**

1. Move it 50 mm left or right.
1. Move it 50 mm forward or back.

**MEASURE (20 s, needs a range of 50 mm).** Draw a square on the table with the sensor. *What it shows:* x and y take turns changing. Plot them together and you get your square!

**QUIZ** (answer in bold): 

- x and y are like... - **map coordinates** / colours / temperatures
- A computer mouse senses... - **movement on a surface** / sound / air
- Moving only left/right changes... - **x** / y / neither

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

#### Switch

*Jacdac service `switch` (0x1ad29402), reading in **no unit***

**What it is.** A switch stays where you put it: ON (1) or OFF (0), unlike a button that springs back. Jacdac sends On and Off events when it changes.

**How it works.** The switch moves a contact that either closes the circuit (ON) or opens it (OFF). It stays in place until you move it again.

**Used for.** Light switches. Power switches. Mode selectors on toys and tools.

**Fun fact.** The light switch on your wall is a switch, but a doorbell is a button.

**TRY IT challenges**

1. Turn the switch ON.
1. Turn the switch OFF.

**MEASURE (20 s, needs a range of 1 ).** Flip the switch a few times in 20 s. *What it shows:* Only two levels appear: 0 and 1. This is called a digital (on/off) signal.

**QUIZ** (answer in bold): 

- A switch is different from a button because... - **it stays in place** / it is bigger / it makes sound
- ON is shown as... - **1** / 0 / 100
- Which one is a switch? - **A wall light switch** / A doorbell / A keyboard key

#### Pressure button

*Jacdac service `analog-button` (0x1865adc9), reading in **%***

**What it is.** A pressure (analog) button measures HOW HARD you press, from 0% to 100%, not just on or off.

**How it works.** A pressure-sensitive material changes its resistance when squeezed. The harder you press, the lower the resistance and the higher the reading.

**Used for.** Game triggers. Musical keyboards that play louder when hit harder. Digital scales.

**Fun fact.** Good piano keyboards measure how fast and hard you press to make the sound natural.

**TRY IT challenges**

1. Press gently (over 30%).
1. Press hard (over 80%).
1. Make it ACTIVE twice.

**MEASURE (20 s, needs a range of 60 %).** Press softly, medium and hard for 20 s. *What it shows:* You can see three different heights - an analog button gives many levels, not just 0 and 1.

**QUIZ** (answer in bold): 

- An analog button measures... - **how hard you press** / only on/off / the time
- Pressing harder makes the reading... - **higher** / lower / zero
- Where would you use one? - **A game trigger** / A light switch / A clock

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

#### Flex sensor

*Jacdac service `flex` (0x1f47c6c6), reading in **%***

**What it is.** A flex sensor measures how much it is bent. Straight is about 0%; bending one way makes it positive, the other way negative.

**How it works.** It is a strip covered with conductive ink. Bending stretches the ink and the tiny cracks open, so its resistance goes up. The module measures that.

**Used for.** Gloves that track finger movement. Robot hands. Game controllers. Detecting door movement.

**Fun fact.** Some early VR gloves used flex sensors on every finger.

**TRY IT challenges**

1. Bend it one way (over 30%).
1. Bend and straighten it by 40.

**MEASURE (20 s, needs a range of 40 %).** Bend your finger with the sensor on it 5 times. *What it shows:* Each bend makes a hill on the graph - you are recording your finger moving!

**QUIZ** (answer in bold): 

- A flex sensor measures... - **bending** / light / sound
- Straight gives about... - **0%** / 100% / -100%
- A data glove uses it to... - **track fingers** / measure rain / play notes

#### Gamepad

*Jacdac service `gamepad` (0x108f7456), reading in **no unit** (buttons, x, y)*

**What it is.** A Jacdac gamepad has a thumbstick and buttons. It reports the stick position (x and y from -1 to 1) and which buttons are pressed.

**How it works.** The thumbstick moves two potentiometers, one for left-right and one for up-down. Buttons are switches. Each button has its own bit in one number.

**Used for.** Game controllers. Driving robots. Wheelchair controls. Drones.

**Fun fact.** Each button is one 'bit' (0 or 1), so one number can hold many buttons.

**TRY IT challenges**

1. Push the stick right (x over 0.5).
1. Push the stick up or down (y under -0.5).
1. Press buttons 3 times.

**MEASURE (20 s, needs a range of 1 ).** Move the stick in a circle for 20 s. *What it shows:* x and y go up and down like waves, one after the other.

**QUIZ** (answer in bold): 

- The stick centre gives x =... - **0** / 1 / 100
- A thumbstick contains... - **two potentiometers** / a microphone / a light bulb
- Many buttons fit in one number using... - **bits** / colours / sounds

#### Keypad

*Jacdac service `matrix-keypad` (0x13062dc8), reading in **no unit** (key)*

**What it is.** A keypad is a grid of buttons, like on a phone or door lock. It reports which key is pressed.

**How it works.** Keys sit where rows and columns of wires cross. The module powers one row at a time and checks which column is connected, so a few wires can read many keys.

**Used for.** Door codes. Calculators. Vending machines. Phones.

**Fun fact.** A 4x4 keypad has 16 keys but only needs 8 wires.

**TRY IT challenges**

1. Press 4 keys.
1. Hold a key for a long click.

**MEASURE (20 s, needs a range of 3 ).** Type a short code on the keypad. *What it shows:* Each key has a number. The graph steps up and down to show which keys you pressed.

**QUIZ** (answer in bold): 

- A 4x4 keypad has... - **16 keys** / 4 keys / 44 keys
- Keys are arranged in... - **rows and columns** / a circle / a line
- Where is a keypad used? - **A door lock** / A thermometer / A fan

#### Touch pads

*Jacdac service `multitouch` (0x1d112ab5), reading in **no unit** (pad)*

**What it is.** Capacitive touch pads feel your finger without being pressed - like a phone screen. It can also detect taps and swipes.

**How it works.** Your body stores electric charge. When your finger comes near a pad, the pad's capacitance goes up. The module measures each pad and notices the change.

**Used for.** Phone and tablet screens. Touch lamps. Lift buttons. Interactive art.

**Fun fact.** Touch screens do not work with normal gloves because the cloth blocks your body's charge.

**TRY IT challenges**

1. Touch the pads 3 times.
1. Swipe across the pads.

**MEASURE (20 s, needs a range of 100 ).** Touch the pads one after the other for 20 s. *What it shows:* Each pad's value jumps when touched. Fingers near (but not touching) cause smaller bumps.

**QUIZ** (answer in bold): 

- Capacitive touch feels... - **your body's electric charge** / heat / pressure only
- Do touch pads work with thick gloves? - **Usually not** / Always / Only on Mondays
- Which uses capacitive touch? - **A phone screen** / A light switch / A bike bell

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

#### Blood oxygen

*Jacdac service `pulse-oximeter` (0x10bb4eb6), reading in **%***

**What it is.** A pulse oximeter estimates how much oxygen your blood carries (SpO2). Healthy is usually 95-100%.

**How it works.** It shines red and infrared light through your finger. Blood with oxygen absorbs them differently from blood without. Comparing the two gives the oxygen level.

**Used for.** Hospitals and clinics. Mountain climbers. Pilots. Health research.

**Fun fact.** Blood with lots of oxygen is bright red; blood with less oxygen is darker red.

**TRY IT challenges**

1. Place your finger on the sensor and keep still.

**MEASURE (30 s, needs a range of 1 %).** Hold your finger still for 30 s. *What it shows:* A healthy reading stays steady near 95-100%. Moving your finger makes noisy readings.

**QUIZ** (answer in bold): 

- A healthy SpO2 is about... - **95-100%** / 50% / 10%
- It uses... - **red and infrared light** / sound waves / heat
- Why keep still? - **Moving makes noisy readings** / It tickles / To save battery

#### Weight scale

*Jacdac service `weight-scale` (0x1f4d5040), reading in **g***

**What it is.** A weight scale (load cell) measures how heavy something is. Here it is shown in grams (g); 1000 g = 1 kg.

**How it works.** A metal bar bends very slightly under weight. Strain gauges glued to it stretch, changing their resistance. The module measures that tiny change and calculates the weight.

**Used for.** Kitchen and bathroom scales. Shops. Counting parts in factories. Bee hive monitors.

**Fun fact.** A load cell bar bends less than the width of a hair, but the sensor can still measure it.

**TRY IT challenges**

1. Put an object on the scale (over 50 g).
1. Add or remove 100 g.

**MEASURE (30 s, needs a range of 100 g).** Add coins or objects one at a time. *What it shows:* Each object makes the line step up. The size of each step is the weight of that object.

**QUIZ** (answer in bold): 

- 1 kg equals... - **1000 g** / 100 g / 10 g
- A load cell measures... - **tiny bending** / light / sound
- Adding objects makes the graph... - **step up** / step down / wiggle randomly

### Electricity & time

#### Voltage

*Jacdac service `dc-voltage-measurement` (0x1633ac19), reading in **V***

**What it is.** A voltage sensor measures electrical 'push' in volts (V). A AA battery is about 1.5 V, a USB port gives 5 V.

**How it works.** It compares the voltage at its input with a precise reference inside the chip, using an analog-to-digital converter (ADC).

**Used for.** Checking batteries. Solar panel experiments. Electronics labs. Electric cars.

**Fun fact.** The volt is named after Alessandro Volta, who built the first battery in 1800.

**TRY IT challenges**

1. Measure a battery (over 1 V).
1. Measure two different batteries.

**MEASURE (60 s, needs a range of 0.2 V).** Measure a small solar panel or battery while you cover and uncover it. *What it shows:* A solar panel's voltage changes with light. A battery stays nearly flat.

**QUIZ** (answer in bold): 

- A AA battery is about... - **1.5 V** / 230 V / 0.01 V
- Volts measure... - **electrical push** / weight / light
- Who was the volt named after? - **Alessandro Volta** / Isaac Newton / Marie Curie

#### Current

*Jacdac service `dc-current-measurement` (0x1912c8ae), reading in **mA***

**What it is.** A current sensor measures how much electricity is flowing, in milliamps (mA). An LED uses about 20 mA; a motor can use hundreds.

**How it works.** The current flows through a tiny resistor. That creates a small voltage (Ohm's law: V = I x R) which the chip measures and converts to current.

**Used for.** Measuring battery drain. Motor overload protection. Phone chargers.

**Fun fact.** Just 0.1 A (100 mA) through the heart can be dangerous - always respect mains power.

**TRY IT challenges**

1. Switch on a load such as an LED or motor (over 5 mA).
1. Change the current by 20 mA.

**MEASURE (30 s, needs a range of 20 mA).** Switch a motor or lamp on and off. *What it shows:* The current jumps when the load switches on. Motors use extra current when they start.

**QUIZ** (answer in bold): 

- Current is measured in... - **amps** / volts / metres
- Ohm's law is... - **V = I x R** / E = mc2 / a + b = c
- A motor starting uses... - **more current** / no current / less current

#### Power supply

*Jacdac service `power` (0x1fa4c95a), reading in **mA***

**What it is.** The Jacdac power module supplies electricity to the bus and reports how much current the modules draw, in milliamps.

**How it works.** It measures current through a sense resistor and can switch power off to protect modules if too much is drawn.

**Used for.** Powering many Jacdac modules. Checking how much energy a project needs.

**Fun fact.** More modules and brighter lights mean more current.

**TRY IT challenges**

1. Plug in or switch on something to change the current by 10 mA.

**MEASURE (30 s, needs a range of 10 mA).** Turn an LED ring brighter and dimmer while recording. *What it shows:* Brighter lights draw more current from the power module.

**QUIZ** (answer in bold): 

- The power module reports... - **current draw** / temperature / distance
- Brighter LEDs draw... - **more current** / less current / no current
- Why can it switch off? - **To protect modules** / To save time / To play music

#### Real-time clock

*Jacdac service `real-time-clock` (0x1a8b1a28), reading in **no unit** (year, month, day, weekday, hour, min, sec)*

**What it is.** A real-time clock (RTC) keeps the date and time, even when the rest of the system is off, thanks to a small battery.

**How it works.** A tiny quartz crystal vibrates exactly 32,768 times per second. The chip counts the vibrations to keep perfect time.

**Used for.** Data loggers that stamp each reading with a time. Alarm clocks. Timers for plant watering.

**Fun fact.** 32,768 is 2 to the power 15, which is easy for computers to divide down to 1 second.

**TRY IT challenges**

1. Watch the seconds tick for a few seconds.

**MEASURE (20 s, needs a range of 10 ).** Record the seconds for 20 s. *What it shows:* Seconds rise steadily then reset to 0 every minute - a sawtooth pattern.

**QUIZ** (answer in bold): 

- An RTC keeps... - **the time and date** / the temperature / the volume
- Its crystal vibrates... - **32,768 times a second** / once a day / never
- Why do data loggers like an RTC? - **To time-stamp readings** / To make noise / To light up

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

#### Single RGB LED

*Jacdac service `led-single` (0x1e3048f8), output*

**What it is.** A single RGB LED shows one colour at a time. It can fade smoothly from one colour to another.

**How it works.** The module mixes red, green and blue. An 'animate' command tells it the target colour and how fast to fade.

**Used for.** Status lights on devices. Mood lamps. Notification lights.

**Fun fact.** Your phone's notification light is a single RGB LED.

**TRY IT challenges**

1. Send 3 different colours.
1. Change the brightness.

**QUIZ** (answer in bold): 

- How many colours can be mixed? - **Millions** / Only 3 / Only red
- The 'animate' command makes it... - **fade to a colour** / beep / spin
- Which three colours are mixed? - **Red, green, blue** / Black, white, grey / Pink, orange, gold

#### Light bulb

*Jacdac service `light-bulb` (0x1cab054c), output*

**What it is.** A light bulb module can be switched on and off and dimmed. Use UP/DOWN for brightness and A to switch.

**How it works.** Dimming works by switching the light on and off very fast (PWM). Longer 'on' times look brighter to our eyes.

**Used for.** Lamps. Night lights. Automatic lighting with a light sensor.

**Fun fact.** LED bulbs use about 80% less energy than old filament bulbs.

**TRY IT challenges**

1. Switch the bulb ON.
1. Change the brightness 3 times.
1. Switch it OFF.

**QUIZ** (answer in bold): 

- Dimming works by... - **switching on/off very fast** / cooling the bulb / adding water
- LED bulbs use... - **less energy** / more energy / no energy at all
- PWM means the light is... - **flickering faster than we see** / always off / broken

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

#### 7-segment display

*Jacdac service `seven-segment-display` (0x196158f7), output*

**What it is.** A 7-segment display shows numbers using 7 bars (segments) per digit, like a digital clock.

**How it works.** Each digit has 7 LED bars named a to g. Lighting the right bars draws a number: all 7 make an 8!

**Used for.** Clocks. Scoreboards. Microwave timers. Petrol pumps.

**Fun fact.** The number 8 uses all 7 segments; the number 1 uses only 2.

**TRY IT challenges**

1. Show 3 different numbers.
1. Run a countdown.

**QUIZ** (answer in bold): 

- How many segments make the 8? - **7** / 3 / 10
- The number 1 uses... - **2 segments** / 7 segments / no segments
- Where would you see one? - **A digital clock** / A book / A plant

#### Dot matrix

*Jacdac service `dot-matrix` (0x110d154b), output*

**What it is.** A dot matrix is a grid of LEDs (like the micro:bit's 5x5 lights). Each dot can be on or off to draw pictures and letters.

**How it works.** Rows and columns of LEDs are switched very quickly one row at a time (multiplexing). It happens so fast it looks like all are on together.

**Used for.** Scrolling signs. Bus destination boards. Simple icons on devices.

**Fun fact.** The micro:bit itself has a 5x5 dot matrix display.

**TRY IT challenges**

1. Show 3 different pictures.

**QUIZ** (answer in bold): 

- Each dot can be... - **on or off** / any smell / a number
- Multiplexing means... - **lighting rows very fast in turn** / using magnets / adding batteries
- Which device has a 5x5 matrix? - **micro:bit** / a fridge / a bike

#### Character screen

*Jacdac service `character-screen` (0x1f37c56a), output*

**What it is.** A character screen (LCD) shows lines of text, letters and numbers. Choose a message and send it.

**How it works.** Each character is drawn from a small grid of pixels. The brain sends the text; the screen's chip turns letters into pixels.

**Used for.** Printers. Vending machines. Weather station displays. Lab instruments.

**Fun fact.** Many character screens show 16 characters on 2 lines.

**TRY IT challenges**

1. Send 2 different messages.

**QUIZ** (answer in bold): 

- A character screen shows... - **text** / smells / temperature
- Text is sent as... - **characters (letters)** / colours / sounds
- A common size is... - **16 x 2 characters** / 1 x 1 / 1000 x 1000

#### Braille display

*Jacdac service `braille-display` (0x13bfb7cc), output*

**What it is.** A braille display raises small pins so blind people can read text with their fingertips.

**How it works.** Each braille cell has 6 (or 8) dots. Tiny actuators push pins up or down to form letters. The brain sends the patterns.

**Used for.** Computers for blind readers. Signs. Learning braille.

**Fun fact.** Braille was invented by Louis Braille when he was just 15 years old.

**TRY IT challenges**

1. Send 2 different words.

**QUIZ** (answer in bold): 

- Braille is read with... - **fingertips** / ears / eyes only
- A braille cell has... - **6 dots** / 26 dots / 1 dot
- Who invented braille? - **Louis Braille** / Thomas Edison / Ada Lovelace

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

#### Sound player

*Jacdac service `sound-player` (0x1403d338), output*

**What it is.** A sound player plays stored sound effects by name, like 'hello' or 'laser'.

**How it works.** The sounds are saved in the module's memory. The brain sends a 'play' command with the sound's name.

**Used for.** Talking toys. Museum exhibits. Game sound effects.

**Fun fact.** Recorded sound is stored as thousands of numbers per second.

**TRY IT challenges**

1. Play 2 sounds.

**QUIZ** (answer in bold): 

- How does the brain choose a sound? - **It sends its name** / It sings / It shakes
- Sounds are stored as... - **numbers** / light / water
- Where might you use it? - **A talking toy** / A thermometer / A ruler

#### Speech

*Jacdac service `speech-synthesis` (0x1204d995), output*

**What it is.** A speech synthesiser reads text aloud with a computer voice.

**How it works.** It splits words into small sounds (phonemes) and joins them together to make speech.

**Used for.** Screen readers for blind users. Talking clocks. Announcements.

**Fun fact.** Stephen Hawking spoke for decades using a speech synthesiser.

**TRY IT challenges**

1. Make it say 2 phrases.

**QUIZ** (answer in bold): 

- Speech synthesis turns... - **text into speech** / speech into light / heat into sound
- Words are built from small sounds called... - **phonemes** / pixels / atoms
- Who uses screen readers? - **Blind users** / Birds / Plants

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

#### Dual motors

*Jacdac service `dual-motors` (0x1529d537), output*

**What it is.** Two motors controlled together - perfect for a robot with a left and right wheel.

**How it works.** Each wheel gets its own speed. Same speed = straight. Different speeds = turning. Opposite speeds = spin on the spot.

**Used for.** Robot cars. Tanks. Wheelchairs. Lawn robots.

**Fun fact.** Tanks steer by driving one track faster than the other.

**TRY IT challenges**

1. Drive forward.
1. Make a turn.
1. Stop.

**QUIZ** (answer in bold): 

- To spin on the spot, the wheels go... - **opposite ways** / the same way / nowhere
- Same speed on both wheels means... - **straight** / circle / stop
- What steers like this? - **A tank** / A boat sail / A kite

#### Relay

*Jacdac service `relay` (0x183fe656), output*

**What it is.** A relay is a switch controlled by electricity. A small signal from the brain can switch a bigger circuit, like a lamp or a pump.

**How it works.** A small current powers an electromagnet that pulls a metal contact, closing a separate circuit. You can often hear it click!

**Used for.** Switching lamps, pumps and heaters. Car indicators (that click!). Smart plugs.

**Fun fact.** The ticking sound of car indicators used to come from a relay.

**TRY IT challenges**

1. Switch the relay ON.
1. Switch it OFF.
1. Switch it on 3 times.

**QUIZ** (answer in bold): 

- A relay is... - **an electric switch** / a sensor / a battery
- Inside is... - **an electromagnet** / a speaker / a camera
- Why use a relay? - **Small signal controls a big circuit** / To measure light / To store data

#### Solenoid

*Jacdac service `solenoid` (0x171723ca), output*

**What it is.** A solenoid pulls or pushes a metal rod in a straight line when it gets power.

**How it works.** A coil of wire becomes a magnet when current flows, pulling the iron rod into the middle of the coil.

**Used for.** Door locks. Pinball flippers. Water valves. Doorbells.

**Fun fact.** Pinball machines use solenoids to flick the flippers.

**TRY IT challenges**

1. Pull the solenoid 3 times.

**QUIZ** (answer in bold): 

- A solenoid moves... - **in a straight line** / in a circle / not at all
- It works using... - **an electromagnet** / sound / light
- Where are solenoids used? - **Door locks** / Thermometers / Books

#### Vibration motor

*Jacdac service `vibration-motor` (0x183fc4a2), output*

**What it is.** A vibration motor makes things shake - like a phone on silent. You can send buzz patterns.

**How it works.** A small motor spins an off-centre weight. Because it is unbalanced, the whole module wobbles quickly.

**Used for.** Phones and watches. Game controllers. Alerts for deaf users.

**Fun fact.** Game controllers use vibration so you can 'feel' explosions.

**TRY IT challenges**

1. Send 3 buzz patterns.

**QUIZ** (answer in bold): 

- The weight inside is... - **off-centre** / perfectly balanced / liquid
- Phones vibrate to... - **alert you silently** / charge / cool down
- Who benefits from vibration alerts? - **Deaf users** / Plants / Fish

## Part 4 - Every Jacdac service

The LIBRARY on the console lists all 116 service types from the Jacdac specification. Modules marked *System / advanced* are used by Jacdac itself or by advanced projects; the lab still recognises them and shows their raw data.

| Service | ID | Kind | Reading | Events | Description |
|---|---|---|---|---|---|
| Colour sensor | 0x1630d567 | Sensor (several values) | `u0.16 u0.16 u0.16` % | - | A colour sensor measures how much red, green and blue light comes from an object. Mixing those three numbers can describe almost any colour. The screen fills a paint pot with the colour it sees. |
| Illuminance (lux) | 0x1e6ecaf2 | Sensor | `u22.10` lux | - | An illuminance sensor measures light in lux, a real scientific unit. A dark room is about 1 lux, a classroom about 300 lux and a sunny day over 10,000 lux. |
| Light level | 0x17dc9a1c | Sensor | `u0.16` % | - | A light sensor measures how bright it is around it. It gives a number from 0% (totally dark) to 100% (very bright). The screen shows a room that turns from night to day as the light changes. |
| Reflected light | 0x126c4cb2 | Sensor | `u0.16` % | - | A reflected light sensor shines its own light down and measures how much bounces back. White surfaces reflect a lot, black surfaces reflect very little. Robots use it to follow a black line. |
| UV index | 0x1f6e0d90 | Sensor | `u16.16` UVI | - | Ultraviolet (UV) light comes from the Sun. We cannot see it, but it can burn skin. The UV index tells you how strong it is: 0-2 low, 3-5 moderate, 6-7 high, 8+ very high. |
| Air pressure | 0x1e117cea | Sensor | `u22.10` hPa | - | Air pressure is the weight of all the air above you pushing down. It is measured in hectopascals (hPa). Normal pressure at sea level is about 1013 hPa. Falling pressure often means rain is coming. |
| Air quality index | 0x14ac6ed6 | Sensor | `u16.16` AQI | - | The Air Quality Index (AQI) is one simple number for how clean the air is: 0-50 good, 51-100 moderate, 101-150 unhealthy for sensitive people, over 150 unhealthy. |
| CO2 (air quality) | 0x169c9dc6 | Sensor | `u22.10` ppm | - | This sensor estimates how much carbon dioxide (CO2) is in the air, in parts per million (ppm). Fresh outside air is about 420 ppm. A full classroom with closed windows can go over 1500 ppm, which makes people sleepy. |
| Humidity | 0x16c810b8 | Sensor | `u22.10` % | - | A humidity sensor measures how much water vapour is in the air, as relative humidity (%RH). 30% feels dry, 50% is comfortable and 90% feels sticky and muggy. |
| Rain gauge | 0x13734c95 | Sensor | `u16.16` mm | - | A rain gauge measures how much rain has fallen, in millimetres (mm). 1 mm of rain means the water would be 1 mm deep on flat ground. |
| Temperature | 0x1421bac7 | Sensor | `i22.10` C | - | A temperature sensor measures how hot or cold something is, in degrees Celsius (C). Water freezes at 0 C and a classroom is about 22 C. The screen shows a thermometer and a landscape from snowy to beach. |
| TVOC (air pollution) | 0x12a5b597 | Sensor | `u22.10` ppb | - | TVOC means Total Volatile Organic Compounds: gases from paint, glue, perfume, cleaning sprays and cooking. Measured in parts per billion (ppb). Under 220 ppb is good. |
| Wind direction | 0x186be92b | Sensor | `u16` deg | - | A wind vane shows where the wind comes from, as an angle: 0 = north, 90 = east, 180 = south, 270 = west. |
| Wind speed | 0x1b591bbf | Sensor | `u16.16` m/s | - | A wind speed sensor (an anemometer) measures how fast the air moves, in metres per second. A light breeze is about 3 m/s; a storm can be over 25 m/s. |
| Conductivity | 0x1f1f7277 | Sensor | `u22.10` uS/cm | - | Conductivity tells how easily electricity flows through water. Pure water hardly conducts; salty water conducts well. It is measured in microsiemens per cm (uS/cm). |
| pH (acidity) | 0x1e9778c5 | Sensor | `u4.12` pH | - | A pH probe measures how acidic or alkaline a liquid is. pH 7 is neutral (pure water). Below 7 is acidic (lemon juice is about 2). Above 7 is alkaline (soap is about 10). |
| Soil moisture | 0x1d4aa3b3 | Sensor | `u0.16` % | - | A soil moisture sensor tells you how wet the soil is. Push its legs into a plant pot: dry soil gives a low number, wet soil a high number. The screen shows a plant that droops when thirsty. |
| Water level | 0x147b62ed | Sensor | `u0.16` % | - | A water level sensor tells you how high the water is in a container, from 0% (empty) to 100% (full). The screen shows a tank filling up. |
| Sound level | 0x14ad1a5d | Sensor | `u0.16` % | Loud, Quiet | A sound level sensor measures how loud it is around it, from 0% (silent) to 100% (very loud). On screen, a cat sleeps when it is quiet and wakes up when it is noisy! |
| Accelerometer | 0x1f140409 | Sensor (several values) | `i12.20 i12.20 i12.20` g | Tilt Up, Tilt Down, Tilt Left, Tilt Right, Face Up, Face Down, Freefall, Shake, Force2g, Force3g, Force6g, Force8g | An accelerometer measures acceleration and tilt in three directions: x (left-right), y (forward-back) and z (up-down). Lying flat, z shows about 1 g - that is gravity! The screen shows a bubble spirit level. |
| Compass | 0x15b7b9bf | Sensor | `u16.16` deg | - | A compass module tells you which way you are facing, as an angle: 0 = north, 90 = east, 180 = south, 270 = west. |
| Distance | 0x141a6b8a | Sensor | `u16.16` cm | - | A distance sensor measures how far away an object is, here in centimetres. The screen shows a car parking: it beeps faster as it gets closer to the wall. |
| Gyroscope | 0x1e1b06f2 | Sensor (several values) | `i12.20 i12.20 i12.20` deg/s | - | A gyroscope measures how fast something is spinning, in degrees per second, around three axes. Still = 0. Spinning fast = a big number. |
| Magnet sensor (Hall) | 0x12fe180f | Sensor | `i1.15` % | Active, Inactive | A Hall effect sensor detects magnets. It gives a number from -100% to 100%: one magnetic pole (N) makes it positive, the other (S) negative, and no magnet gives about 0. |
| Magnetometer | 0x13029088 | Sensor (several values) | `i32 i32 i32` uT | - | A magnetometer measures magnetic fields in three directions, in microtesla (uT). Earth's own field is about 50 uT. A fridge magnet nearby gives a much bigger number. |
| Motion (PIR) | 0x1179a749 | Sensor | `u8` | Movement | A PIR motion sensor detects people or animals moving nearby. It says 1 when something moves and 0 when all is still. The screen shows an alarm that flashes when someone moves. |
| Position (x, y) | 0x1dc37f55 | Sensor (several values) | `i22.10 i22.10` mm | - | A planar position sensor reports where something is on a flat surface, as x and y in millimetres - like coordinates on a map. |
| Rotation speed (RPM) | 0x19f8e291 | Sensor | `i24.8` rpm | - | This sensor measures how fast something spins, in rotations per minute (RPM). A washing machine can spin at 1200 rpm; a bike wheel at about 200 rpm. |
| Button | 0x1473a263 | Sensor | `u0.16` % | Down, Up, Hold | A button is the simplest input: pressed or not pressed. Jacdac buttons also send EVENTS: Down when pressed, Up when released and Hold when kept down. |
| Flex sensor | 0x1f47c6c6 | Sensor | `i1.15` % | - | A flex sensor measures how much it is bent. Straight is about 0%; bending one way makes it positive, the other way negative. |
| Gamepad | 0x108f7456 | Sensor (several values) | `u32 i1.15 i1.15` | Buttons changed | A Jacdac gamepad has a thumbstick and buttons. It reports the stick position (x and y from -1 to 1) and which buttons are pressed. |
| Keypad | 0x13062dc8 | Sensor | `r: u8` | Down, Up, Click, Long click | A keypad is a grid of buttons, like on a phone or door lock. It reports which key is pressed. |
| Pressure button | 0x1865adc9 | Sensor | `u0.16` % | Active, Inactive | A pressure (analog) button measures HOW HARD you press, from 0% to 100%, not just on or off. |
| Rotary encoder | 0x10fa29c9 | Sensor | `i32` clicks | - | A rotary encoder is a knob that turns forever in both directions. It counts clicks: turning right adds, turning left subtracts. |
| Slider / knob | 0x1f274746 | Sensor | `u0.16` % | - | A potentiometer is a slider or a knob. It reports its position from 0% to 100%. On screen it works like a volume control. |
| Switch (also switch-button) | 0x1ad29402 | Sensor | `u8` | On, Off | A switch stays where you put it: ON (1) or OFF (0), unlike a button that springs back. Jacdac sends On and Off events when it changes. |
| Touch pads | 0x1d112ab5 | Sensor | `r: i16` | Touch, Release, Tap, Long press, Swipe +, Swipe - | Capacitive touch pads feel your finger without being pressed - like a phone screen. It can also detect taps and swipes. |
| Blood oxygen | 0x10bb4eb6 | Sensor | `u8.8` % | - | A pulse oximeter estimates how much oxygen your blood carries (SpO2). Healthy is usually 95-100%. |
| Heart rate | 0x166c6dc4 | Sensor | `u16.16` bpm | - | A heart rate sensor counts heartbeats per minute (bpm). Resting, most children are about 70-100 bpm. Exercise makes it go up. |
| Weight scale | 0x1f4d5040 | Sensor | `u16.16` g | - | A weight scale (load cell) measures how heavy something is. Here it is shown in grams (g); 1000 g = 1 kg. |
| Current | 0x1912c8ae | Sensor | `f64` mA | - | A current sensor measures how much electricity is flowing, in milliamps (mA). An LED uses about 20 mA; a motor can use hundreds. |
| Power supply | 0x1fa4c95a | Sensor | `u16` mA | Power Status Changed | The Jacdac power module supplies electricity to the bus and reports how much current the modules draw, in milliamps. |
| Real-time clock | 0x1a8b1a28 | Sensor (several values) | `u16 u8 u8 u8 u8 u8 u8` | - | A real-time clock (RTC) keeps the date and time, even when the rest of the system is off, thanks to a small battery. |
| Voltage | 0x1633ac19 | Sensor | `f64` V | - | A voltage sensor measures electrical 'push' in volts (V). A AA battery is about 1.5 V, a USB port gives 5 V. |
| 7-segment display | 0x196158f7 | Output | - | - | A 7-segment display shows numbers using 7 bars (segments) per digit, like a digital clock. |
| Braille display | 0x13bfb7cc | Output | - | - | A braille display raises small pins so blind people can read text with their fingertips. |
| Character screen | 0x1f37c56a | Output | - | - | A character screen (LCD) shows lines of text, letters and numbers. Choose a message and send it. |
| Dot matrix | 0x110d154b | Output | - | - | A dot matrix is a grid of LEDs (like the micro:bit's 5x5 lights). Each dot can be on or off to draw pictures and letters. |
| LED ring / RGB LEDs | 0x1609d4f0 | Output | - | - | An RGB LED module has coloured lights. You can choose any colour by mixing red, green and blue, and set the brightness. Use UP/DOWN to pick a colour and A to send it. |
| Light bulb | 0x1cab054c | Output | - | - | A light bulb module can be switched on and off and dimmed. Use UP/DOWN for brightness and A to switch. |
| Single RGB LED | 0x1e3048f8 | Output | - | - | A single RGB LED shows one colour at a time. It can fade smoothly from one colour to another. |
| Traffic light | 0x15c38d9b | Output | - | - | A mini traffic light with red, yellow and green LEDs. You can switch each light or run the full traffic sequence. |
| Buzzer | 0x1b57b1d7 | Output | - | - | A buzzer plays tones and notes. Use LEFT/RIGHT to choose a note on the piano and A to play it. |
| Sound player | 0x1403d338 | Output | - | - | A sound player plays stored sound effects by name, like 'hello' or 'laser'. |
| Speech | 0x1204d995 | Output | - | - | A speech synthesiser reads text aloud with a computer voice. |
| Dual motors | 0x1529d537 | Output | - | - | Two motors controlled together - perfect for a robot with a left and right wheel. |
| Motor | 0x17004cd8 | Output | - | - | A DC motor spins. You can set its speed and direction from -100% (full reverse) to 100% (full forward). |
| Relay | 0x183fe656 | Output | - | - | A relay is a switch controlled by electricity. A small signal from the brain can switch a bigger circuit, like a lamp or a pump. |
| Servo | 0x12fc9103 | Output | - | - | A servo is a motor that turns to an exact angle and holds it, usually from -90 to 90 degrees. Use UP/DOWN to set the angle. |
| Solenoid | 0x171723ca | Output | - | - | A solenoid pulls or pushes a metal rod in a straight line when it gets power. |
| Vibration motor | 0x183fc4a2 | Output | - | - | A vibration motor makes things shake - like a phone on silent. You can send buzz patterns. |
| Arcade gamepad | 0x1deaa06e | System / advanced | `r: u8 u0.8` | Down, Up | Arcade-style gamepad buttons (A, B, D-pad). |
| Arcade screen (also indexed-screen) | 0x16fa36e5 | System / advanced | - | - | A colour pixel screen driven by MakeCode Arcade. |
| Arcade sound | 0x1fc63606 | System / advanced | - | - | Streams Arcade game sound to a speaker module. |
| Azure iot hub health (also cloud-configuration) | 0x1462eefc | System / advanced | - | Connection Status Change, Message Sent | Health of a connection to Microsoft Azure IoT Hub. |
| Barcode reader | 0x1c739e6c | System / advanced | - | Detect | Reads barcodes and QR codes and reports the text. |
| Bit radio | 0x1ac986cf | System / advanced | - | - | Bridges Jacdac to the micro:bit radio. |
| Bootloader | 0x1ffa9948 | System / advanced | - | - | Lets a module receive new firmware (updates). |
| Bridge | 0x1fe5b46f | System / advanced | - | - | Joins two Jacdac buses together. |
| Capacitive button | 0x2865adc9 | System / advanced | - | - | Calibration helper for touch buttons. |
| Cloud adapter | 0x14606e9c | System / advanced | - | On Json, On Binary, Change | Sends data to and from a cloud service. |
| Codal message bus | 0x121ff81d | System / advanced | - | Message | Forwards micro:bit (CODAL) events over Jacdac. |
| Control | 0x0 | System / advanced | - | - | Every module has it: announces services, identify, reset. |
| Cursor character screen | 0x195ee163 | System / advanced | - | - | A text screen with a cursor (LCD/OLED). |
| Dashboard | 0x1be59107 | System / advanced | - | - | A device that shows a dashboard of other modules. |
| Device script condition | 0x1196796d | System / advanced | - | Signalled | Signal used by DeviceScript programs. |
| Device script manager | 0x1134ea2b | System / advanced | - | Program Panic, Program Change | Runs DeviceScript programs on a module. |
| Devs dbg | 0x155b5b40 | System / advanced | - | Suspended | Debugger for DeviceScript programs. |
| Dmx | 0x11cf8c05 | System / advanced | - | - | Sends DMX512 commands to stage lights. |
| Gpio | 0x10d85a69 | System / advanced | `b` | - | General-purpose pins: reads and sets digital/analog pins. |
| Hid adapter | 0x1e5758b5 | System / advanced | - | Changed | Maps Jacdac buttons to computer keyboard/mouse. |
| Hid joystick | 0x1a112155 | System / advanced | - | - | Acts as a joystick for a computer (USB HID). |
| Hid keyboard (also keyboard) | 0x18b05b6a | System / advanced | - | - | Acts as a keyboard for a computer (USB HID). |
| Hid mouse (also mouse) | 0x1885dc1c | System / advanced | - | Up, Down, Click, Double Click | Acts as a mouse for a computer (USB HID). |
| I2c | 0x1c18ca43 | System / advanced | - | - | Talks to I2C chips through a module. |
| Infrastructure | 0x1e1589eb | System / advanced | - | - | Marks a device that is part of the bus itself (hub, bridge). |
| Iot hub | 0x19ed364c | System / advanced | - | Connected, Connection Error, Devicebound Str | Sends messages to an IoT hub. |
| Keyboard client | 0x113d023e | System / advanced | - | Down, Hold | Reports keys pressed on a computer keyboard. |
| Led strip | 0x126f00e0 | System / advanced | - | - | Runs light programs on long LED strips. |
| Logger | 0x12dc1fca | System / advanced | - | - | Sends debug messages from modules. |
| Microphone | 0x113dac86 | System / advanced | - | - | Records raw sound samples. |
| Midi output | 0x1a848cd7 | System / advanced | - | - | Sends MIDI music messages to instruments. |
| Model runner | 0x140f9a78 | System / advanced | `r: f32` | - | Runs a machine-learning model and reports its outputs. |
| Pccontroller | 0x113d0987 | System / advanced | - | - | Asks a computer to open web pages or apps. |
| Pcmonitor | 0x18627b15 | System / advanced | - | - | Measures a computer monitor. |
| Power supply | 0x1f40375f | System / advanced | - | - | A power supply that can be switched and set. |
| Pressure button | 0x281740c3 | System / advanced | - | - | Pressure threshold settings for buttons. |
| Proto test | 0x16c7466a | System / advanced | - | EBool, EU32, EI32, EString, EBytes, EI8U8U16I32, EU8String | Used to test the Jacdac protocol itself. |
| Proxy | 0x16f19949 | System / advanced | - | - | A brain running in proxy (dongle) mode. |
| Rng | 0x1789f0a2 | System / advanced | - | - | Makes truly random numbers from physical noise. |
| Role manager | 0x1e4b7e66 | System / advanced | - | Change | Remembers which module plays which role in a program. |
| Ros | 0x1524f42c | System / advanced | - | - | Bridges to the Robot Operating System (ROS). |
| Rover | 0x19f4d06b | System / advanced | `i16.16 i16.16 i16.16 i16.16 i16.16` | - | Position and speed of a robot rover. |
| Sat nav | 0x19dd6136 | System / advanced | `u64 i9.23 i9.23 u16.16 i26.6 u16.16` | Inactive | Satellite navigation (GPS): latitude, longitude, altitude. |
| Sensor aggregator | 0x1d90e1c5 | System / advanced | `b` | - | Collects samples from several sensors together. |
| Serial | 0x11bae5c4 | System / advanced | - | - | A serial (UART) port over Jacdac. |
| Settings | 0x1107dc4a | System / advanced | - | Change | Stores settings on a module. |
| Sound recorder with playback | 0x1b72bf50 | System / advanced | - | - | Records a short sound and plays it back. |
| Sound spectrum | 0x157abc1e | System / advanced | `b` | - | Splits sound into frequency bands (like a music visualiser). |
| Tcp | 0x1b43b70b | System / advanced | - | - | Network (TCP) connections. |
| Timeseries aggregator | 0x1192bdcc | System / advanced | - | - | Collects time-series data for upload. |
| Unique brain | 0x103c4ee5 | System / advanced | - | - | Marks the one main brain on the bus. |
| Usb bridge | 0x18f61a4a | System / advanced | - | - | Connects the bus to a computer over USB. |
| Verified telemetry | 0x2194841f | System / advanced | - | Telemetry Status Change, Fingerprint Template Change | Checks sensor data is genuine and healthy. |
| Wifi | 0x18aae1fa | System / advanced | `i8` dB | Got Ip, Lost Ip, Scan Complete, Networks Changed, Connection Failed | Wi-Fi connection: network scanning and signal strength. |
| Wssk | 0x13b739fe | System / advanced | - | - | Secure connection to a cloud server. |
