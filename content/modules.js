// ============================================================
//  SENSOR:LAB - lesson content (single source)
//  tools/gen.js turns this file + tools/services.json into
//  catdata.ts (used by the console) and docs/MANUAL.md.
//
//  Per module:
//    scene   which animated picture the console draws
//    unit, mul, dec, lo, hi   how to show the reading:
//            shown = raw * mul, with `dec` decimals; lo..hi is the
//            normal range used for graphs, meters and scenes
//    fields  names of the values when a reading has several
//    what / how / uses / fact   lesson text (MEET IT, HOW IT WORKS)
//    tasks   TRY IT challenges, checked automatically:
//            "above F V|text"  value F goes above V (shown units)
//            "below F V|text"  value F goes below V
//            "range F V|text"  value F moves by at least V
//            "event C N|text"  event code C happens N times
//            "do TAG N|text"   (outputs) do action TAG N times
//    measure MEASURE challenge: "seconds|range|instruction|what it shows"
//    quiz    3 questions: "question|right answer|wrong|wrong"
// ============================================================

exports.groups = [
    "Light & colour",
    "Weather & air",
    "Water & soil",
    "Sound",
    "Motion & position",
    "Touch & controls",
    "Body & health",
    "Lights & displays",
    "Sound makers",
    "Movers",
    "Advanced & system",
]

exports.modules = {
    // ---------------- Light & colour ----------------
    "light-level": {
        group: 0, scene: "light", name: "Light level", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100,
        what: "A light sensor measures how bright it is around it. It gives a number from 0% (totally dark) to 100% (very bright). The screen shows a room that turns from night to day as the light changes.",
        how: "Inside is a photoresistor or a tiny LED used backwards. When light hits it, more electricity can flow. The module measures that flow and turns it into a number. It is a ratio, not an exact unit, so two sensors may not agree perfectly.",
        uses: "Street lamps that switch on at night. Phones that dim the screen in the dark. Garden lights. Plant growth experiments.",
        fact: "Your eye also adjusts to light: the pupil grows in the dark to let more light in.",
        tasks: ["below 0 20|Cover the sensor with your hand until the room turns to NIGHT (under 20%).", "above 0 70|Shine a torch or point it at a window to make DAY (over 70%).", "range 0 50|Make the light change by at least 50 points."],
        measure: "20|40|Record 20 s while you slowly cover and uncover the sensor.|The line drops when you cover it and rises when light comes back. The steeper the line, the faster the light changed.",
        quiz: ["What does 0% light mean?|Completely dark|Very bright|The sensor is broken",
            "A street lamp uses a light sensor to...|switch on when it gets dark|measure the temperature|count cars",
            "Light level is a ratio. That means...|it compares, it is not an exact unit|it is measured in metres|it never changes"],
    },
    "reflected-light": {
        group: 0, scene: "line", name: "Reflected light", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100,
        what: "A reflected light sensor shines its own light down and measures how much bounces back. White surfaces reflect a lot, black surfaces reflect very little. Robots use it to follow a black line.",
        how: "An infrared LED shines on the surface. A light sensor next to it measures the light that comes back. Close and shiny surfaces give high numbers; dark or far surfaces give low numbers.",
        uses: "Line-following robots. Counting objects on a conveyor belt. Detecting if a paper tray is empty.",
        fact: "Black looks black because it absorbs most of the light that hits it.",
        tasks: ["above 0 60|Hold it over white paper (over 60%).", "below 0 20|Hold it over something black (under 20%).", "range 0 40|Slide it across a black line and back."],
        measure: "20|40|Slide the sensor slowly over black and white stripes for 20 s.|Every stripe makes a bump in the graph. Count the bumps to count the stripes!",
        quiz: ["White paper reflects...|a lot of light|no light|only sound",
            "A line-following robot looks for...|a dark line on a light floor|loud noises|hot spots",
            "Where does the light come from?|An LED on the module|The Moon|The screen"],
    },
    "color": {
        group: 0, scene: "color", name: "Colour sensor", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100, fields: ["red", "green", "blue"],
        what: "A colour sensor measures how much red, green and blue light comes from an object. Mixing those three numbers can describe almost any colour. The screen fills a paint pot with the colour it sees.",
        how: "Tiny light sensors sit behind red, green and blue filters. Each one only measures its own colour. Together they give three numbers, just like the pixels on a screen.",
        uses: "Sorting sweets or recycling by colour. Matching paint colours. Robots that follow coloured paths.",
        fact: "Your eyes also have three kinds of colour cells: for red, green and blue.",
        tasks: ["above 0 50|Show it something RED (red over 50%).", "above 2 50|Show it something BLUE (blue over 50%).", "range 1 30|Change the green amount by 30."],
        measure: "20|30|Show it 4 different coloured objects, 5 s each.|Each object makes the three lines jump to a new mix. A red object has a high red line and low green and blue.",
        quiz: ["Which three colours does it measure?|Red, green, blue|Black, white, grey|Pink, yellow, cyan",
            "A white object gives...|high red, green AND blue|only red|zero for all",
            "Sorting machines use colour sensors to...|separate items by colour|weigh things|play music"],
    },

    // ---------------- Weather & air ----------------
    "temperature": {
        group: 1, scene: "temp", name: "Temperature", unit: "C", mul: 1, dec: 1, lo: -10, hi: 50,
        what: "A temperature sensor measures how hot or cold something is, in degrees Celsius (C). Water freezes at 0 C and a classroom is about 22 C. The screen shows a thermometer and a landscape from snowy to beach.",
        how: "Many sensors use a thermistor: a part whose electrical resistance changes with heat. Others use a chip that measures how electrons move in silicon. The module turns that into degrees.",
        uses: "Weather stations. Fridges and ovens. Fever thermometers. Greenhouses. Keeping fish tanks warm.",
        fact: "The coldest temperature ever recorded on Earth was -89 C in Antarctica.",
        tasks: ["above 0 28|Warm it up with your hands (over 28 C).", "range 0 3|Change the temperature by at least 3 degrees.", "below 0 20|Cool it down: blow on it or touch something cold (under 20 C)."],
        measure: "60|2|Hold the sensor in your hand for 30 s, then let go for 30 s.|Temperature changes slowly: the curve rises gently and falls gently. This is called heat transfer.",
        quiz: ["Water freezes at...|0 C|100 C|22 C",
            "Why does the reading change slowly?|Heat takes time to move|The sensor is lazy|Numbers are slow",
            "A thermistor changes its...|resistance with heat|colour with light|shape with sound"],
    },
    "humidity": {
        group: 1, scene: "humid", name: "Humidity", unit: "%", mul: 1, dec: 0, lo: 0, hi: 100,
        what: "A humidity sensor measures how much water vapour is in the air, as relative humidity (%RH). 30% feels dry, 50% is comfortable and 90% feels sticky and muggy.",
        how: "A thin layer inside soaks up water vapour from the air. The more water it holds, the more electricity it stores (its capacitance). The chip measures that and reports %RH.",
        uses: "Weather forecasts. Museums protecting old paintings. Bathroom fans. Growing plants and mushrooms.",
        fact: "Warm air can hold much more water vapour than cold air. That is why humidity is 'relative'.",
        tasks: ["above 0 70|Breathe gently on the sensor (over 70%).", "range 0 10|Change the humidity by 10 points.", "below 0 60|Wait for it to dry back down (under 60%)."],
        measure: "40|10|Breathe on it 3 times during 40 s.|Each breath makes a quick peak, then the air slowly dries again. Your breath carries water vapour!",
        quiz: ["Humidity measures...|water vapour in the air|wind speed|light",
            "Breathing on the sensor makes humidity...|go up|go down|stay the same",
            "Comfortable indoor humidity is about...|50%|5%|99%"],
    },

    // ---------------- Water & soil ----------------
    "soil-moisture": {
        group: 2, scene: "soil", name: "Soil moisture", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100,
        what: "A soil moisture sensor tells you how wet the soil is. Push its legs into a plant pot: dry soil gives a low number, wet soil a high number. The screen shows a plant that droops when thirsty.",
        how: "Water lets electricity flow (and store charge) much better than dry soil. The sensor measures this between its two legs. More water = higher reading.",
        uses: "Automatic plant watering. Farms saving water. School garden projects.",
        fact: "Most house plants like soil that is damp but not soaking wet - too much water drowns roots.",
        tasks: ["below 0 20|Hold it in the air or in dry soil (under 20%).", "above 0 50|Put it in wet soil or touch it with wet fingers (over 50%).", "range 0 40|Water the soil and watch it change by 40."],
        measure: "60|30|Put it in dry soil, then pour a little water and wait.|The reading jumps when water arrives, then slowly falls as the soil drains and dries.",
        quiz: ["Dry soil gives a...|low reading|high reading|negative reading",
            "Why does wet soil read higher?|Water lets electricity flow|Water is hot|Soil is magnetic",
            "Automatic watering systems use it to...|water only when needed|count plants|measure sunlight"],
    },

    // ---------------- Sound ----------------
    "sound-level": {
        group: 3, scene: "sound", name: "Sound level", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100,
        what: "A sound level sensor measures how loud it is around it, from 0% (silent) to 100% (very loud). On screen, a cat sleeps when it is quiet and wakes up when it is noisy!",
        how: "A tiny microphone has a thin plate that vibrates with sound waves. The vibrations become a changing voltage. The module measures how big the vibrations are.",
        uses: "Noise meters in libraries and classrooms. Baby monitors. Clap-activated lights.",
        fact: "Sound travels through air at about 343 metres every second.",
        tasks: ["above 0 60|Clap or shout to make it loud (over 60%).", "below 0 10|Be very quiet (under 10%).", "range 0 50|Make the sound change by 50."],
        measure: "20|40|Record 20 s: clap 5 times with silences in between.|Each clap is a tall, thin spike. Sounds are fast: they come and go in a moment.",
        quiz: ["A microphone turns sound into...|an electrical signal|light|heat",
            "Clapping makes the graph show...|sharp spikes|a flat line|a slow curve",
            "A library noise meter warns when...|it gets too loud|it is too bright|it is too cold"],
    },

    // ---------------- Motion & position ----------------
    "distance": {
        group: 4, scene: "dist", name: "Distance", unit: "cm", mul: 100, dec: 0, lo: 0, hi: 200,
        what: "A distance sensor measures how far away an object is, here in centimetres. The screen shows a car parking: it beeps faster as it gets closer to the wall.",
        how: "Ultrasonic sensors send a sound pulse too high for us to hear and time its echo. Laser (time of flight) sensors do the same with light. Distance = speed x time / 2 (there and back).",
        uses: "Car parking sensors. Robot obstacle avoidance. Automatic doors and taps. Measuring water in tanks.",
        fact: "Bats and dolphins find their way using echoes, just like an ultrasonic sensor.",
        tasks: ["below 0 10|Put your hand very close (under 10 cm).", "above 0 50|Move your hand away (over 50 cm).", "range 0 40|Move your hand back and forth by 40 cm."],
        measure: "20|40|Slowly move your hand towards the sensor and away again, twice.|The graph shows your hand's path: a V shape each time you come close and go away.",
        quiz: ["A parking sensor beeps faster when...|the car is closer|the car is faster|it is raining",
            "Why divide by 2?|The pulse goes there AND back|Sensors are lazy|To make it smaller",
            "Which animal uses echoes?|Bat|Cat|Snail"],
    },
    "motion": {
        group: 4, scene: "pir", name: "Motion (PIR)", unit: "", mul: 1, dec: 0, lo: 0, hi: 1, events: { 1: "Movement" },
        what: "A PIR motion sensor detects people or animals moving nearby. It says 1 when something moves and 0 when all is still. The screen shows an alarm that flashes when someone moves.",
        how: "PIR means Passive InfraRed. Warm bodies give off infrared light. The sensor has two halves; when a warm body moves, one half sees more heat than the other, and it triggers.",
        uses: "Burglar alarms. Lights that switch on when you walk in. Wildlife cameras.",
        fact: "PIR sensors cannot see a person who stands perfectly still!",
        tasks: ["event 1 1|Wave your hand in front of it to trigger MOTION.", "below 0 0.5|Stay still until it goes back to 0."],
        measure: "60|1|Record a minute: walk past it 3 times.|The graph is a row of blocks: 1 while there is movement, 0 when still. This is a digital signal.",
        quiz: ["PIR sensors detect...|warm moving bodies|sound|colours",
            "If you stand perfectly still it will...|not detect you|always detect you|beep",
            "The reading 1 means...|motion detected|1 metre away|1 degree"],
    },
    "accelerometer": {
        group: 4, scene: "level", name: "Accelerometer", unit: "g", mul: 1, dec: 2, lo: -2, hi: 2, fields: ["x", "y", "z"],
        what: "An accelerometer measures acceleration and tilt in three directions: x (left-right), y (forward-back) and z (up-down). Lying flat, z shows about 1 g - that is gravity! The screen shows a bubble spirit level.",
        how: "A tiny weight sits on springs inside the chip. When you tilt or shake it, the weight moves and changes the electrical capacitance. Gravity always pulls the weight down, so it can tell which way is up.",
        uses: "Phones turning the screen. Step counters. Game controllers. Car airbags. Earthquake detectors.",
        fact: "1 g is the pull of Earth's gravity. Astronauts feel about 3 g during launch.",
        tasks: ["above 0 0.5|Tilt it to the right (x over 0.5 g).", "below 1 -0.5|Tilt it forwards or backwards (y under -0.5 g).", "event 139 1|Shake it to trigger the SHAKE event."],
        measure: "20|1|Record 20 s while you tilt it left, right, then shake it.|Tilts give smooth hills; shaking gives a messy zig-zag. Gravity is always there, so z stays near 1 when flat.",
        quiz: ["Lying flat, z reads about...|1 g|0 g|10 g",
            "How many directions does it measure?|3|1|7",
            "Phones use it to...|rotate the screen|measure light|play music"],
    },
    "compass": {
        group: 4, scene: "compass", name: "Compass", unit: "deg", mul: 1, dec: 0, lo: 0, hi: 360,
        what: "A compass module tells you which way you are facing, as an angle: 0 = north, 90 = east, 180 = south, 270 = west.",
        how: "It uses a magnetometer to feel Earth's magnetic field and an accelerometer to know which way is down. The chip combines them to calculate the heading.",
        uses: "Navigation in phones and cars. Robots finding their way. Hiking. Map apps.",
        fact: "Earth's magnetic north pole slowly moves - about 50 km every year.",
        tasks: ["range 0 90|Turn around to change your heading by 90 degrees.", "below 0 20|Face north (under 20 degrees)."],
        measure: "30|180|Turn slowly in a full circle for 30 s.|The heading climbs from 0 to 360, then jumps back to 0 - just like a clock going past midnight.",
        quiz: ["90 degrees means facing...|east|north|south",
            "A compass senses...|Earth's magnetic field|the Sun|sound",
            "Why does it jump from 359 to 0?|A circle starts again|It is broken|Gravity"],
    },
    "magnetic-field-level": {
        group: 4, scene: "magnet", name: "Magnet sensor (Hall)", unit: "%", mul: 100, dec: 0, lo: -100, hi: 100, events: { 1: "Active", 2: "Inactive" },
        what: "A Hall effect sensor detects magnets. It gives a number from -100% to 100%: one magnetic pole (N) makes it positive, the other (S) negative, and no magnet gives about 0.",
        how: "When current flows through a thin plate and a magnet comes near, the electrons are pushed to one side. This creates a small voltage (the Hall effect) that the module measures.",
        uses: "Door and window alarms. Bicycle speed sensors. Laptop lid sensors. Brushless motors.",
        fact: "The Hall effect was discovered by Edwin Hall in 1879, long before computers!",
        tasks: ["above 0 30|Bring a magnet close (over 30%).", "below 0 -30|Flip the magnet to the other pole (under -30%).", "event 1 2|Trigger the ACTIVE event twice."],
        measure: "20|60|Bring a magnet close, flip it, take it away - for 20 s.|One pole goes up, the other goes down. That tells you which side of the magnet is facing.",
        quiz: ["A Hall sensor detects...|magnets|light|sound",
            "Flipping the magnet makes the reading...|change sign (+/-)|stay the same|turn blue",
            "A laptop uses one to know...|when the lid is closed|the battery colour|the time"],
    },

    // ---------------- Touch & controls ----------------
    "button": {
        group: 5, scene: "button", name: "Button", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100, events: { 1: "Down", 2: "Up", 129: "Hold" },
        what: "A button is the simplest input: pressed or not pressed. Jacdac buttons also send EVENTS: Down when pressed, Up when released and Hold when kept down.",
        how: "Pressing pushes two metal contacts together so electricity can flow. The module notices the change and sends an event straight away, so no press is missed.",
        uses: "Doorbells. Game controllers. Lift buttons. Emergency stop buttons.",
        fact: "Programs wait for button 'events' instead of checking all the time - it saves energy.",
        tasks: ["event 1 3|Press the button 3 times.", "event 129 1|Press and HOLD the button for a moment.", "above 0 50|Hold it down (pressure over 50%)."],
        measure: "20|50|Press the button in a rhythm for 20 s: short, short, long.|The graph shows square blocks: short presses are thin, long presses are wide.",
        quiz: ["Which event comes first?|Down|Up|Hold",
            "Hold happens when you...|keep it pressed|press it fast|don't touch it",
            "Inside a button, pressing...|connects two contacts|makes light|heats it up"],
    },
    "potentiometer": {
        group: 5, scene: "slider", name: "Slider / knob", unit: "%", mul: 100, dec: 0, lo: 0, hi: 100,
        what: "A potentiometer is a slider or a knob. It reports its position from 0% to 100%. On screen it works like a volume control.",
        how: "Inside is a strip of resistive material. A metal wiper slides along it. The voltage at the wiper changes smoothly with position, and the module measures that voltage.",
        uses: "Volume knobs. Light dimmers. Joysticks. Mixing desks.",
        fact: "'Pot' is short for potentiometer - DJs call their knobs 'pots'.",
        tasks: ["below 0 5|Move it all the way to 0%.", "above 0 95|Move it all the way to 100%.", "range 0 80|Sweep it back and forth."],
        measure: "20|80|Move the slider slowly from one end to the other and back.|A slow, steady move gives a straight sloped line. Fast moves give steep lines.",
        quiz: ["A potentiometer measures...|position|temperature|light",
            "Half way gives about...|50%|0%|100%",
            "Which uses a potentiometer?|A volume knob|A doorbell|A thermometer"],
    },
    "rotary-encoder": {
        group: 5, scene: "rotary", name: "Rotary encoder", unit: "clicks", mul: 1, dec: 0, lo: -20, hi: 20,
        what: "A rotary encoder is a knob that turns forever in both directions. It counts clicks: turning right adds, turning left subtracts.",
        how: "Two switches inside open and close in turn as the knob rotates. The order they change in tells the direction; each change is one click.",
        uses: "Car radio volume knobs. 3D printer menus. Microwave timers. Computer mouse wheels.",
        fact: "A mouse scroll wheel is a rotary encoder!",
        tasks: ["above 0 5|Turn it right by 5 clicks or more.", "below 0 -5|Turn it left past -5.", "range 0 10|Turn it back and forth by 10 clicks."],
        measure: "20|10|Turn it right 10 clicks, then left 10 clicks.|Each click is a small step - the graph looks like a staircase going up then down.",
        quiz: ["Turning left makes the count...|go down|go up|stay still",
            "Does a rotary encoder have an end stop?|No, it turns forever|Yes, at 100|Yes, at 0",
            "Which is an encoder?|A mouse scroll wheel|A light bulb|A speaker"],
    },

    // ---------------- Body & health ----------------
    "heart-rate": {
        group: 6, scene: "heart", name: "Heart rate", unit: "bpm", mul: 1, dec: 0, lo: 40, hi: 180,
        what: "A heart rate sensor counts heartbeats per minute (bpm). Resting, most children are about 70-100 bpm. Exercise makes it go up.",
        how: "A green or red LED shines into your finger. Each heartbeat pushes more blood through, which absorbs a little more light. The sensor sees tiny changes and counts the beats.",
        uses: "Fitness watches. Hospitals. Sports training. Health research.",
        fact: "A hummingbird's heart can beat over 1200 times per minute!",
        tasks: ["above 0 50|Hold your finger still on the sensor until it reads your heart rate.", "range 0 10|Do 10 star jumps and measure again (change by 10 bpm)."],
        measure: "60|10|Measure resting, do 20 star jumps, then measure again.|Exercise makes your heart beat faster to carry more oxygen to your muscles. It slowly calms down after.",
        quiz: ["bpm means...|beats per minute|blood per metre|breaths per morning",
            "After exercise, heart rate...|goes up|goes down|stops",
            "The sensor uses...|light shining into skin|sound|a magnet"],
    },


    // ---------------- Lights & displays (outputs) ----------------
    "led": {
        group: 7, scene: "ledring", name: "LED ring / RGB LEDs", out: 1,
        what: "An RGB LED module has coloured lights. You can choose any colour by mixing red, green and blue, and set the brightness. Use UP/DOWN to pick a colour and A to send it.",
        how: "Each LED contains three tiny lights: red, green and blue. Changing how strong each one is mixes a colour, just like screen pixels. The brain sends the colours as numbers over Jacdac.",
        uses: "Traffic and status lights. Decorations. Room lighting. Showing data as colours.",
        fact: "Red + green light makes yellow! Light mixes differently from paint.",
        tasks: ["do color 3|Send 3 different colours.", "do bright 2|Change the brightness twice.", "do rainbow 1|Make a rainbow (press B... see controls)."],
        quiz: ["Red + green light makes...|yellow|brown|blue",
            "RGB stands for...|red, green, blue|really great bulb|round glowing ball",
            "Each colour is sent as...|numbers|sounds|smells"],
    },
    "traffic-light": {
        group: 7, scene: "traffic", name: "Traffic light", out: 1,
        what: "A mini traffic light with red, yellow and green LEDs. You can switch each light or run the full traffic sequence.",
        how: "Each colour is a separate LED. The brain sends on/off values for red, yellow and green. A program decides the order and timing.",
        uses: "Road crossings. Railway signals. Teaching sequences and timing in code.",
        fact: "The first electric traffic light was installed in 1914 in Cleveland, USA.",
        tasks: ["do red 1|Switch on RED.", "do green 1|Switch on GREEN.", "do cycle 1|Run a full traffic sequence."],
        quiz: ["Red means...|stop|go|speed up",
            "A traffic sequence is an example of...|an algorithm|a sensor|a battery",
            "Which colour comes between green and red?|Yellow|Blue|Purple"],
    },

    // ---------------- Sound makers ----------------
    "buzzer": {
        group: 8, scene: "piano", name: "Buzzer", out: 1,
        what: "A buzzer plays tones and notes. Use LEFT/RIGHT to choose a note on the piano and A to play it.",
        how: "A buzzer vibrates a thin disc back and forth. The number of vibrations per second is the frequency (Hz): more vibrations = higher pitch.",
        uses: "Alarms. Timers. Game sounds. Door chimes.",
        fact: "The note A above middle C vibrates 440 times every second (440 Hz).",
        tasks: ["do note 5|Play 5 notes.", "do high 1|Play a note higher than 800 Hz.", "do tune 1|Play a tune (MENU > Play tune)."],
        quiz: ["Higher frequency sounds...|higher|lower|quieter",
            "Frequency is measured in...|hertz (Hz)|metres|grams",
            "Middle A is...|440 Hz|4 Hz|44,000 Hz"],
    },

    // ---------------- Movers ----------------
    "servo": {
        group: 9, scene: "servo", name: "Servo", out: 1,
        what: "A servo is a motor that turns to an exact angle and holds it, usually from -90 to 90 degrees. Use UP/DOWN to set the angle.",
        how: "Inside is a motor, gears and a position sensor. It compares where it is with where it should be, and moves until they match. This is called feedback control.",
        uses: "Robot arms. Steering in RC cars. Opening flaps and doors. Animatronic faces.",
        fact: "Servos are used to move the eyes and mouths of theme park robots.",
        tasks: ["do left 1|Turn the servo fully left.", "do right 1|Turn the servo fully right.", "do move 5|Move it to 5 different angles."],
        quiz: ["A servo moves to...|an exact angle|any speed forever|nowhere",
            "Feedback control means it...|checks its position and corrects|plays music|uses solar power",
            "Robot arms use servos to...|move joints|measure light|smell"],
    },
    "motor": {
        group: 9, scene: "fan", name: "Motor", out: 1,
        what: "A DC motor spins. You can set its speed and direction from -100% (full reverse) to 100% (full forward).",
        how: "Electricity through coils makes a magnetic field that pushes against magnets, so the shaft spins. Reversing the current reverses the direction.",
        uses: "Fans. Toy cars. Drills. Electric bikes. Conveyor belts.",
        fact: "Electric motors and generators are the same idea: spin a motor and it makes electricity!",
        tasks: ["do fwd 1|Run the motor forward.", "do rev 1|Run it in reverse.", "do stop 1|Stop it."],
        quiz: ["Negative speed means...|reverse|faster|stop forever",
            "Motors work using...|magnetism|sound|water",
            "Reversing the current makes it...|spin the other way|explode|stop forever"],
    },
}

// ---------------- the Jacdac basics course ----------------
exports.basics = [
    {
        title: "What is Jacdac?",
        pages: [
            "Jacdac is a plug-and-play system for connecting sensors and other modules to a computer brain - here, your ARCADE:BIT.",
            "Every module has its own tiny computer. It knows what it is and tells the brain: 'I am a light sensor!'. You do not have to install anything.",
            "Modules connect with one type of cable. You can chain modules one after another, or use a hub to connect many.",
            "The ARCADE:BIT is the BRAIN: it collects readings, shows them on screen and controls outputs.",
        ],
        quiz: ["The brain in this lab is...|the ARCADE:BIT|the cable|the light sensor",
            "How does the brain know what a module is?|The module tells it|You type its name|It guesses"],
    },
    {
        title: "Connecting modules",
        pages: [
            "Plug a Jacdac cable into the ARCADE:BIT's Jacdac connector and into a module. Modules can be added or removed while the lab is running.",
            "Within a second, the new module appears in EXPLORE. Its little LED blinks to show it is alive.",
            "Many modules? Use a Jacdac hub or chain them. Each module gets a short name such as 'AB12' so you can tell them apart.",
            "Not sure which module is which? Open it in EXPLORE and choose IDENTIFY: the real module will flash its LED.",
            "No modules? Use PRACTICE modules: virtual sensors that live inside the ARCADE:BIT, so you can learn anywhere.",
        ],
        live: "count",
        quiz: ["How do you find which module is which?|IDENTIFY makes it blink|Shake it|Unplug everything",
            "Can you add modules while the lab runs?|Yes|No, restart first|Only on Fridays"],
    },
    {
        title: "Sensors and outputs",
        pages: [
            "SENSORS (inputs) measure the world: light, heat, distance, sound, movement...",
            "OUTPUTS (actuators) change the world: lights, buzzers, motors, screens.",
            "A smart system joins them: a sensor measures, the brain decides, an output acts. Example: dark -> turn on the lamp.",
            "This loop of INPUT -> PROCESS -> OUTPUT is how most machines and robots work.",
        ],
        quiz: ["Which one is a sensor?|Temperature|Buzzer|Motor",
            "Input -> ? -> Output|Process|Battery|Cable"],
    },
    {
        title: "Readings and units",
        pages: [
            "A sensor's main number is called its READING. It is sent as a register (number 0x101) with a set format.",
            "Some readings have real units: degrees C, lux, cm, hPa. Others are ratios from 0 to 1, shown here as 0% to 100%.",
            "Some sensors send several numbers at once - an accelerometer sends x, y and z.",
            "Always check the unit! 25 means something very different in C, cm or %.",
        ],
        quiz: ["The main number a sensor sends is its...|reading|password|colour",
            "An accelerometer sends how many numbers?|3|1|0"],
    },
    {
        title: "Streaming and sampling",
        pages: [
            "Modules STREAM readings: they send a new number again and again, here about 10 times a second.",
            "Each number is a SAMPLE. How often you take samples is the SAMPLE RATE.",
            "Fast things (claps, button presses) need fast sampling. Slow things (temperature, plants growing) can be sampled every minute.",
            "Sampling too slowly can miss things - like taking one photo per hour of a football match!",
        ],
        quiz: ["To catch a quick clap you need...|fast sampling|slow sampling|no sampling",
            "One measurement is called a...|sample|stream|cable"],
    },
    {
        title: "Events",
        pages: [
            "Some changes are EVENTS: a button DOWN, a shake, motion detected. The module sends a message the moment it happens.",
            "Events are great for things that happen suddenly. Readings are great for things that change smoothly.",
            "In EXPLORE, the latest events of a module are shown in its DATA tab.",
        ],
        quiz: ["A button press is best sent as...|an event|a slow reading|a colour",
            "Temperature is best sent as...|a reading|an event|a picture"],
    },
    {
        title: "Graphs and data logging",
        pages: [
            "A graph shows how a reading changes over TIME. Time goes along the bottom (x axis), the value goes up the side (y axis).",
            "MIN is the lowest value, MAX the highest, AVERAGE the typical value. RANGE = MAX - MIN.",
            "The LOGGER records up to 4 sensors at once. You choose the sample rate and how long to record.",
            "After recording, move the cursor along the graph to read exact values, or send the data to a computer as CSV for a spreadsheet.",
        ],
        quiz: ["Range equals...|max - min|max + min|average x 2",
            "Time is usually on the...|x axis (bottom)|y axis (side)|title"],
    },
    {
        title: "Be a scientist",
        pages: [
            "1. ASK a question: 'Is it warmer near the window?'",
            "2. PREDICT what will happen. 3. Plan a FAIR TEST: change only one thing at a time.",
            "4. MEASURE with the logger. Repeat to check your results.",
            "5. CONCLUDE: look at the graph and stats. Was your prediction right? What would you test next?",
        ],
        quiz: ["A fair test changes...|only one thing|everything|nothing",
            "Before measuring you should...|predict|guess the answer later|unplug it"],
    },
]
