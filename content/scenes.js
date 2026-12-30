// ============================================================
//  SENSOR:LAB - scene scripts (drawn by scenes.ts)
//  One op per line:  [conditions] OP colour args...
//  Box: x 0..159, y 0..B (B = box height, M = B/2).
//  Numbers may use terms: "B-24-35f" = B - 24 - 35*f
//  Variables: f g h = reading values 0,1,2 scaled 0..1 (lo..hi)
//             F G H = the same, centred -1..1     a = |F|
//             s c = sine/cosine of time (2 s)     r = 0..1 ramp (1 s)
//             p = heart beat pulse   u v w = values 4,5,6 scaled
//  Colour: "9" or bands by f: "9/12/6/5" (low .. high)
//  Conditions: ?20-45 (f in %), ?G20-45 ?H.. ?A.. (g, h, |F|),
//             ?b500 blink, ?e1 event 1 seen in the last 1.5 s,
//             ?k16 bit 16 of value 0 is set
//  Ops: R fill rect x y w h   O rect outline   C fill circle x y r
//       Q circle outline      L line x1 y1 x2 y2
//       T triangle x1 y1 x2 y2 x3 y3   S small text  P text (_ = space)
//       N needle x y len angle0 sweep value      (degrees, 0 = right)
//       X rotor x y r1 r2 n speed(deg/s)         D drops x y w h n speed
//       K cloud x y   Y tree x ground   U person x ground
//       M level bars x y n   G dial face x y r
//       ! status tag: colours and texts in bands, e.g. "! 10/2 STILL/MOTION!"
// ============================================================

exports.scenes = {
    light: `
R 9/14/13/13 0 0 160 B
R 14/7/7/7 0 B-12 160 12
R 15/12/6/6 12 16 70 B-36
?0-25 D 1 14 18 66 B-42 8 0
?0-25 C 1 66 28 6
?0-25 C 15 69 26 6
?25-101 C 5 32 B-24-30f 4+4f
?75-101 X 5 32 B-54 10 14 8 25
?50-101 K 1 50 30
O 1 10 14 74 B-32
R 1 46 16 2 B-36
R 14 128 B-40 2 28
R 14 120 B-12 18 2
?30-101 T 1 120 B-40 138 B-40 129 B-50
?0-30 T 5 120 B-40 138 B-40 129 B-50
?0-30 L 5 129 B-38 116 B-13
?0-30 L 5 129 B-38 142 B-13
?0-30 S 5 86 B-44 LAMP_ON
! 12/4/6/5 NIGHT/DUSK/DAY/BRIGHT_SUN`,


    temp: `
R 13/6/6/6/6 0 0 160 B
R 1/1/10/10/5 0 B-14 160 14
?80-101 R 8 104 B-14 56 14
?0-40 K 1 106 22
?40-101 C 5 130 24 5+4f
?60-101 X 5 130 24 11 15 8 20
?0-40 D 1 34 12 120 B-28 14 22
?0-20 C 1 80 B-22 9
?0-20 C 1 80 B-36 6
?0-20 R 15 78 B-38 1 1
?0-20 R 15 82 B-38 1 1
?0-20 R 4 80 B-36 4 1
?20-80 Y 10/10/11/10/10 82 B-14
?80-101 R 7 80 B-40 2 26
?80-101 T 2 64 B-38 98 B-38 81 B-48
R 1 18 B-63 9 49
C 1 22 B-12 7
C 2 22 B-12 5
R 2 20 B-16-44f 5 4+44f
R 14 28 B-60 3 1
R 14 28 B-38 3 1
R 14 28 B-16 3 1
! 6/6/10/4/2 FREEZING/COLD/MILD/WARM/HOT!`,

    humid: `
R 6/6/13 0 0 160 B
R 5/10/10 0 B-12 160 12
?0-33 C 5 130 26 8
?0-33 X 5 130 26 11 14 8 20
?0-33 R 11 60 B-36 6 24
?0-33 R 11 54 B-28 6 3
?0-33 R 11 54 B-34 3 8
?0-33 R 11 66 B-30 6 3
?0-33 R 11 69 B-36 3 8
?33-101 Y 10 60 B-12
?25-101 K 1/1/1/14 14 26
?50-101 K 1/1/1/14 50 32
?75-101 K 14 90 24
?66-101 D 8 0 32 160 B-44 18 70
D 8 10 40 140 20 3+6f 0
! 4/10/8 DRY/COMFORTABLE/HUMID_&_MUGGY`,

    soil: `
R 6 0 0 160 B
T 7 58 B-26 102 B-26 96 B-2
T 7 58 B-26 64 B-2 96 B-2
R 3 56 B-29 48 5
R 7/7/15/15/15 59 B-27 42 3
?40-101 D 8 62 B-22 36 14 4+8f 0
?40-101 L 11 80 B-28 80 B-62
?40-101 T 10 80 B-44 93 B-50 86 B-41
?40-101 T 10 80 B-40 67 B-46 74 B-37
?40-101 C 2 80 B-62 4
?40-101 C 5 80 B-62 1
?20-40 L 11 80 B-28 82 B-52
?20-40 L 11 82 B-52 89 B-56
?20-40 T 5 81 B-40 93 B-42 87 B-37
?20-40 T 5 81 B-40 69 B-42 75 B-37
?20-40 C 5 89 B-56 2
?0-20 L 11 80 B-28 82 B-46
?0-20 L 11 82 B-46 94 B-40
?0-20 T 7 81 B-36 92 B-30 86 B-34
?0-20 T 7 81 B-36 70 B-30 75 B-34
?0-20 C 7 95 B-39 2
?85-101 D 8 30 B-10 100 8 6 0
! 2/4/10/10/8 THIRSTY!/A_BIT_DRY/HAPPY/HAPPY/TOO_WET`,



    dist: `
R 6 0 0 160 B
R 14 0 B-10 160 10
R 5 4 B-6 8 1
R 5 36 B-6 8 1
R 5 68 B-6 8 1
R 5 100 B-6 8 1
R 3 146 14 14 B-24
L 7 146 26 159 26
L 7 146 40 159 40
L 7 146 54 159 54
R 2 100-86f B-23 44 9
R 2 108-86f B-30 24 8
R 6 111-86f B-28 8 5
R 6 121-86f B-28 8 5
C 15 110-86f B-14 4
C 15 134-86f B-14 4
R 5 142-86f B-21 2 3
L 1 146-86f B-36 144 B-36
L 1 146-86f B-38 146-86f B-34
L 1 144 B-38 144 B-34
! 2/4/10/10/10/10/10/10/10/10 STOP!/CLOSE/OK/OK/OK/OK/OK/OK/OK/OK`,

    pir: `
R 14 0 0 160 B
R 7 0 B-12 160 12
R 9 20 22 26 B-34
C 5 41 B-30 1
C 1 140 20 5
C 13 140 20 3
?50-101 ?b250 T 2 140 20 50+40r B-13 76+40r B-13
?50-101 U 15 62+40r B-12
?0-50 C 11 90 18 6
?50-101 C 3 90 18 6
?50-101 ?b200 C 2 90 18 6
! 10/2 ALL_STILL/MOTION!`,

    sound: `
R 12 0 0 160 B
R 3 0 B-12 160 12
C 4 56 B-22 12
R 4 44 B-22 24 10
L 4 44 B-16 32 B-22+3s
?0-30 C 4 70 B-20 8
?0-30 T 4 63 B-24 66 B-31 69 B-26
?0-30 T 4 71 B-26 74 B-31 77 B-24
?0-30 L 15 65 B-20 68 B-20
?0-30 L 15 72 B-20 75 B-20
?0-30 P 1 80 B-36 z
?0-30 ?b700 P 1 88 B-44 z
?30-101 C 4 70 B-34 8
?30-101 T 4 63 B-38 66 B-49 69 B-40
?30-101 T 4 71 B-40 74 B-49 77 B-38
?30-70 C 15 67 B-35 1
?30-70 C 15 73 B-35 1
?70-101 C 15 67 B-35 2
?70-101 C 15 73 B-35 2
?70-101 P 5 80 B-52 !!
M 126 B-4 10
! 10/5/2 QUIET..._zzz/NOISY/LOUD!`,

    button: `
R 15 0 0 160 B
R 14 26 M 44 18
?0-50 C 2 48 M 16
?0-50 R 2 32 M 33 8
?0-50 C 1 43 M-5 3
?50-101 C 3 48 M+6 16
?50-101 R 3 32 M+6 33 2
?50-101 X 5 118 28 16 20 8 0
C 14/5 118 28 13
R 13 113 41 11 8
! 13/10 RELEASED/PRESSED`,


    slider: `
R 15 0 0 160 B
R 14 29 B-72 3 64
R 14 42 B-72 4 1
R 14 42 B-40 4 1
R 14 42 B-8 4 1
R 13 21 B-11-60f 19 7
R 1 21 B-8-60f 19 1
?10-101 Q 10 94 M+4 15
?35-101 Q 10 94 M+4 22
?60-101 Q 5 94 M+4 29
?85-101 Q 2 94 M+4 36
R 15 56 4 34 B-8
R 13 80 M-2 8 12
T 13 88 M-2 99 M-12 99 M+20
T 13 88 M-2 99 M+20 88 M+10
! 13/8/8/2 MUTE/SOFT/MEDIUM/LOUD`,

    rotary: `
R 15 0 0 160 B
Q 13 56 M+6 32
C 14 56 M+6 28
Q 13 56 M+6 28
N 4 56 M+6 24 -450 720 f
C 4 56 M+6 3
X 13 56 M+6 33 34 20 0
! 8/8 LEFT/RIGHT`,

    magnet: `
R 15 0 0 160 B
R 11 14 M-6 20 20
R 15 20 M 8 8
?A10-101 L 12 34 M-6 120-70a M-3
?A10-101 L 12 34 M+10 120-70a M+7
?A40-101 L 12 34 M-12 120-70a M-6
?A40-101 L 12 34 M+16 120-70a M+10
?50-101 R 2 120-70a M-3 14 14
?50-101 R 8 134-70a M-3 14 14
?50-101 P 1 124-70a M+1 N
?50-101 P 1 138-70a M+1 S
?0-50 R 8 120-70a M-3 14 14
?0-50 R 2 134-70a M-3 14 14
?0-50 P 1 124-70a M+1 S
?0-50 P 1 138-70a M+1 N
?50-101 ! 2 N_POLE
?0-50 ! 8 S_POLE
?A60-101 ! 5 STRONG!
?A0-10 ! 13 NO_MAGNET`,

    level: `
R 15 0 0 160 B
R 5 8 18 84 14
O 4 7 17 86 16
R 15 42 18 1 14
R 15 58 18 1 14
C 1 50-37F 25 5
C 11 126 M+8 26
Q 10 126 M+8 13
Q 10 126 M+8 26
C 1 126-21F M+8-21G 4
?55-101 ! 5 TILT_RIGHT
?0-45 ! 5 TILT_LEFT
?G55-101 ! 5 TILT_BACK
?G0-45 ! 5 TILT_FORWARD
?45-55 ?G45-55 ! 10 LEVEL
?e139 ! 2 SHAKE!`,


    compass: `
R 15 0 0 160 B
C 14 80 M+6 34
Q 13 80 M+6 34
P 2 78 M-24 N
P 1 104 M+3 E
P 1 78 M+30 S
P 1 50 M+3 W
N 2 80 M+6 24 -90 360 f
N 1 80 M+6 -14 -90 360 f
C 1 80 M+6 2
! 8 NORTH/NORTH-EAST/NORTH-EAST/EAST/EAST/SOUTH-EAST/SOUTH-EAST/SOUTH/SOUTH/SOUTH-WEST/SOUTH-WEST/WEST/WEST/NORTH-WEST/NORTH-WEST/NORTH`,

    color: `
R 15 0 0 160 B
R 13 20 28 50 B-34
R 14 18 25 54 6
P 2 80 28 R
R 14 92 29 50 6
R 2 92 29 50f 6
P 10 80 42 G
R 14 92 43 50 6
R 10 92 43 50g 6
P 8 80 56 B
R 14 92 57 50 6
R 8 92 57 50h 6`,





    heart: `
R 15 0 0 160 B
C 2 31-2p M-2 9+3p
C 2 49+2p M-2 9+3p
T 2 22-4p M+1 58+4p M+1 40 M+22+3p
L 10 76 M 96 M
L 10 96 M 100 M-16
L 10 100 M-16 104 M+8
L 10 104 M+8 108 M
L 10 108 M 154 M
C 5 76+78r M 2
! 8/8/10/10/4/4/2 RESTING/RESTING/NORMAL/NORMAL/ACTIVE/ACTIVE/EXERCISE!`,









    line: `
R 1 0 0 160 B
R 15 70 0 18 B
R 8 73-50f 30 24 30
R 15 70-50f 34 3 10
R 15 97-50f 34 3 10
R 15 70-50f 48 3 10
R 15 97-50f 48 3 10
C 2 85-50f 28 3
! 14/8/8 ON_THE_LINE/EDGE/WHITE_FLOOR`,




    // ---------- output panels (f = the panel's main state 0..1) ----------

    traffic: `
R 15 0 0 160 B
R 14 66 12 28 B-16
C 15 80 26 9
?k1 C 2 80 26 9
C 15 80 M+6 9
?k2 C 5 80 M+6 9
C 15 80 B-16 9
?k4 C 10 80 B-16 9`,

    servo: `
R 15 0 0 160 B
R 14 64 B-14 32 12
X 13 80 B-14 46 47 8 0
N 1 80 B-14 40 180 180 f
N 4 80 B-14 40 180 180 f
C 13 80 B-14 4`,

    fan: `
R 15 0 0 160 B
Q 14 60 M+4 30
X 8 60 M+4 4 26 3 900F
X 8 61 M+4 4 26 3 900F
X 8 60 M+5 4 26 3 900F
C 13 60 M+4 4
R 14 58 M+34 4 B`,



}
