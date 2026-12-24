// ============================================================
//  SENSOR:LAB - control panels for output modules
//  panels.draw(...) shows the output on screen; panels.key(...)
//  changes it and sends the Jacdac register/command to the real
//  (or practice) module. Every action is reported with lab.did()
//  so TRY IT challenges can check it.
// ============================================================

namespace panels {
    const demoSt: number[] = []
    let demoKey = ""
    function st(e: cat.Entry, m: jd.Mod): number[] {
        if (m) return m.st
        if (demoKey != e.key) { demoKey = e.key; demoSt.splice(0, demoSt.length) }
        return demoSt
    }
    function g(s: number[], i: number, d: number): number {
        while (s.length <= i) s.push(NaN)
        if (isNaN(s[i])) s[i] = d
        return s[i]
    }
    function did(m: jd.Mod, tag: string) { lab.did(m, tag) }

    // 12 hues + white: RGB and the nearest palette colour
    const HUE_R = [255, 255, 255, 128, 0, 0, 0, 0, 0, 128, 255, 255, 255]
    const HUE_G = [0, 128, 220, 255, 255, 255, 255, 128, 0, 0, 0, 0, 255]
    const HUE_B = [0, 0, 0, 0, 0, 128, 255, 255, 255, 255, 255, 128, 255]
    const HUE_P = [2, 4, 5, 10, 10, 11, 6, 8, 8, 12, 12, 12, 1]
    const HUE_N = ["red", "orange", "yellow", "lime", "green", "teal", "cyan", "sky", "blue", "purple", "magenta", "pink", "white"]
    const NOTES = [262, 277, 294, 311, 330, 349, 370, 392, 415, 440, 466, 494, 523]
    const NOTE_N = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B", "C"]
    const MSGS = ["Hello world!", "Sensor Lab", "I love science", "Jacdac rocks", "Temp is ok", "Go team!"]
    const WORDS = ["hello", "sun", "cat", "jacdac", "lab", "abc"]
    const SOUNDS = ["hello", "beep", "laser", "applause", "success", "alarm"]
    const PHRASES = ["Hello, I am a robot", "Welcome to the lab", "The light is on", "Science is fun", "Good morning", "Goodbye"]
    const VIB = ["short", "long", "heartbeat", "SOS"]
    const DOTS = ["heart", "smile", "arrow", "cross", "tick", "random"]
    const DOT_ROWS = [
        [0x0a, 0x1f, 0x1f, 0x0e, 0x04], [0x00, 0x0a, 0x00, 0x11, 0x0e], [0x04, 0x0e, 0x15, 0x04, 0x04],
        [0x11, 0x0a, 0x04, 0x0a, 0x11], [0x00, 0x01, 0x02, 0x14, 0x08]]

    export function keys(e: cat.Entry): string {
        switch (e.scene) {
            case "ledring": return "L/R hue U/D bright A send"
            case "bulb": return "A on/off  U/D brightness"
            case "traffic": return "U/D light A switch R run"
            case "seg7": return "U/D number A show R count"
            case "dots": case "lcd": case "braille": case "player": case "phone": return "L/R choose  A send"
            case "piano": return "L/R note U/D octave A play"
            case "servo": return "L/R turn  A centre"
            case "fan": return "U/D speed  A stop"
            case "robot": return "D-pad drive  A stop"
            case "relay": return "A switch on/off"
            case "solenoid": return "A pull"
        }
        return "no controls for this output"
    }

    export function key(e: cat.Entry, m: jd.Mod, k: number): boolean {
        const s = st(e, m)
        const v = practice.forMod(m)
        const sc = e.scene
        if (sc == "ledring") {
            const hue = g(s, 0, 0), br = g(s, 1, 6)
            if (k == app.K_LEFT || k == app.K_RIGHT) { s[0] = (hue + (k == app.K_RIGHT ? 1 : -1) + 14) % 14; sfx.move() }
            else if (k == app.K_UP || k == app.K_DOWN) {
                s[1] = ui.clamp(br + (k == app.K_UP ? 1 : -1), 0, 10)
                if (s[1] != br) { sendLed(e, m, s); did(m, "bright") }
                return true
            } else if (k == app.K_A) {
                sendLed(e, m, s)
                did(m, s[0] == 13 ? "rainbow" : "color")
                sfx.select()
            } else return false
            return true
        }
        if (sc == "bulb") {
            const on = g(s, 0, 0), br = g(s, 1, 10)
            if (k == app.K_A) { s[0] = on ? 0 : 1; did(m, s[0] ? "on" : "off"); sfx.click() }
            else if (k == app.K_UP || k == app.K_DOWN) { s[1] = ui.clamp(br + (k == app.K_UP ? 1 : -1), 1, 10); s[0] = 1; did(m, "bright") }
            else return false
            if (m) m.setReg(0x1, "u0.16", [s[0] ? s[1] / 10 : 0])
            return true
        }
        if (sc == "traffic") {
            const sel = g(s, 3, 0)
            g(s, 0, 0); g(s, 1, 0); g(s, 2, 0); g(s, 4, 0)
            if (k == app.K_UP || k == app.K_DOWN) { s[3] = (sel + (k == app.K_DOWN ? 1 : 2)) % 3; sfx.move(); return true }
            if (k == app.K_A) {
                s[4] = 0
                s[sel] = s[sel] ? 0 : 1
                if (s[sel]) did(m, ["red", "yellow", "green"][sel])
                sendTraffic(m, s)
                sfx.click()
                return true
            }
            if (k == app.K_RIGHT) { s[4] = 1; s[5] = control.millis(); did(m, "cycle"); sfx.select(); return true }
            return false
        }
        if (sc == "seg7") {
            const n = g(s, 0, 42)
            g(s, 1, 0)
            if (k == app.K_UP || k == app.K_DOWN) { s[0] = ui.clamp(n + (k == app.K_UP ? 1 : -1), -999, 9999); s[1] = 0; sfx.move(); return true }
            if (k == app.K_LEFT) { s[0] = n == 0 ? 0 : Math.idiv(n, 10); return true }
            if (k == app.K_A) { sendNumber(m, s[0]); did(m, "num"); sfx.select(); return true }
            if (k == app.K_RIGHT) { s[1] = 1; s[2] = control.millis(); if (s[0] <= 0) s[0] = 10; did(m, "count"); return true }
            return false
        }
        if (sc == "dots" || sc == "lcd" || sc == "braille" || sc == "player" || sc == "phone") {
            const list = sc == "dots" ? DOTS : sc == "lcd" ? MSGS : sc == "braille" ? WORDS : sc == "phone" ? VIB : e.key == "speech-synthesis" ? PHRASES : SOUNDS
            const i = g(s, 0, 0)
            if (k == app.K_LEFT || k == app.K_RIGHT || k == app.K_UP || k == app.K_DOWN) {
                s[0] = (i + (k == app.K_RIGHT || k == app.K_DOWN ? 1 : list.length - 1)) % list.length
                sfx.move()
                return true
            }
            if (k != app.K_A) return false
            s[1] = control.millis()
            if (sc == "dots") { sendDots(m, i); did(m, "draw") }
            else if (sc == "lcd") { if (m) m.setRegBuf(0x2, Buffer.fromUTF8(MSGS[i])); did(m, "msg") }
            else if (sc == "braille") { if (m) m.setRegBuf(0x2, Buffer.fromUTF8(brailleText(WORDS[i]))); did(m, "msg") }
            else if (sc == "phone") { sendVibe(m, i); did(m, "buzz") }
            else {
                if (m) m.command(0x80, Buffer.fromUTF8(list[i]))
                if (!m || v) sfx.preview(i)
                did(m, "play")
            }
            sfx.select()
            return true
        }
        if (sc == "piano") {
            const n = g(s, 0, 0), oct = g(s, 1, 1)
            if (k == app.K_LEFT || k == app.K_RIGHT) { s[0] = (n + (k == app.K_RIGHT ? 1 : 13)) % 14; return true }
            if (k == app.K_UP || k == app.K_DOWN) { s[1] = ui.clamp(oct + (k == app.K_UP ? 1 : -1), 0, 2); return true }
            if (k != app.K_A) return false
            s[2] = control.millis()
            if (n == 13) { playTune(m, !m || !!v); did(m, "tune"); return true }
            const hz = noteHz(n, s[1])
            if (m) m.command(0x81, cat.pack("u16 u0.16 u16", [Math.round(1000000 / hz), 0.5, 300]))
            if (!m || v) sfx.tone(hz, 300)
            did(m, "note")
            if (hz > 800) did(m, "high")
            return true
        }
        if (sc == "servo") {
            const a = g(s, 0, 0)
            if (k == app.K_LEFT || k == app.K_RIGHT) s[0] = ui.clamp(a + (k == app.K_LEFT ? -15 : 15), -90, 90)
            else if (k == app.K_UP || k == app.K_DOWN) s[0] = ui.clamp(a + (k == app.K_DOWN ? -5 : 5), -90, 90)
            else if (k == app.K_A) s[0] = 0
            else return false
            if (m) { m.setReg(0x1, "u8", [1]); m.setReg(0x2, "i16.16", [s[0]]) }
            if (s[0] != a) did(m, "move")
            if (s[0] <= -90) did(m, "left")
            if (s[0] >= 90) did(m, "right")
            sfx.move()
            return true
        }
        if (sc == "fan") {
            const sp = g(s, 0, 0)
            if (k == app.K_UP || k == app.K_DOWN || k == app.K_RIGHT || k == app.K_LEFT) s[0] = ui.clamp(sp + (k == app.K_UP || k == app.K_RIGHT ? 1 : -1), -10, 10)
            else if (k == app.K_A) s[0] = 0
            else return false
            if (m) { m.setReg(0x1, "u8", [s[0] != 0 ? 1 : 0]); m.setReg(0x2, "i1.15", [s[0] / 10.001]) }
            did(m, s[0] > 0 ? "fwd" : s[0] < 0 ? "rev" : "stop")
            sfx.move()
            return true
        }
        if (sc == "robot") {
            g(s, 0, 0); g(s, 1, 0)
            if (k == app.K_UP) { s[0] = 6; s[1] = 6; did(m, "fwd") }
            else if (k == app.K_DOWN) { s[0] = -6; s[1] = -6; did(m, "rev") }
            else if (k == app.K_LEFT) { s[0] = -4; s[1] = 4; did(m, "turn") }
            else if (k == app.K_RIGHT) { s[0] = 4; s[1] = -4; did(m, "turn") }
            else if (k == app.K_A) { s[0] = 0; s[1] = 0; did(m, "stop") }
            else return false
            if (m) { m.setReg(0x1, "u8", [s[0] || s[1] ? 1 : 0]); m.setReg(0x2, "i1.15 i1.15", [s[0] / 10, s[1] / 10]) }
            sfx.move()
            return true
        }
        if (sc == "relay") {
            if (k != app.K_A) return false
            s[0] = g(s, 0, 0) ? 0 : 1
            if (m) m.setReg(0x1, "u8", [s[0]])
            did(m, s[0] ? "on" : "off")
            sfx.click()
            return true
        }
        if (sc == "solenoid") {
            if (k != app.K_A) return false
            g(s, 0, 0)
            s[0] = 1; s[1] = control.millis()
            if (m) m.setReg(0x1, "u8", [1])
            did(m, "pull")
            sfx.click()
            return true
        }
        return false
    }

    function noteHz(n: number, oct: number) {
        let hz = NOTES[Math.min(n, 12)]
        if (oct == 0) hz = Math.idiv(hz, 2)
        if (oct == 2) hz *= 2
        return hz
    }
    function playTune(m: jd.Mod, local: boolean) {
        const tune = [0, 4, 7, 12, 7, 4, 0]
        control.runInParallel(() => {
            for (const n of tune) {
                const hz = n == 12 ? 523 : NOTES[n]
                if (m) m.command(0x81, cat.pack("u16 u0.16 u16", [Math.round(1000000 / hz), 0.5, 180]))
                if (local) sfx.tone(hz, 160)
                pause(200)
            }
        })
    }
    function sendLed(e: cat.Entry, m: jd.Mod, s: number[]) {
        if (!m) return
        const hue = s[0], br = s[1] / 10
        if (e.key == "led-single") {
            const h = hue == 13 ? 0 : hue
            m.command(0x80, cat.pack("u8 u8 u8 u8", [HUE_R[h] * br, HUE_G[h] * br, HUE_B[h] * br, 40]))
            return
        }
        const q = m.query(0x182, 5000)
        const n = q && q.length >= 2 ? Math.min(64, q.getNumber(NumberFormat.UInt16LE, 0)) : 12
        const b = Buffer.create(n * 3)
        for (let i = 0; i < n; i++) {
            const h = hue == 13 ? Math.idiv(i * 12, n) : hue
            b[i * 3] = HUE_R[h]; b[i * 3 + 1] = HUE_G[h]; b[i * 3 + 2] = HUE_B[h]
        }
        m.setReg(0x1, "u0.8", [br])
        m.setRegBuf(0x2, b)
    }
    function sendTraffic(m: jd.Mod, s: number[]) {
        if (!m) return
        m.setReg(0x80, "u8", [s[0]]); m.setReg(0x81, "u8", [s[1]]); m.setReg(0x82, "u8", [s[2]])
    }
    function sendNumber(m: jd.Mod, n: number) {
        if (m) m.command(0x80, cat.pack("f64", [n]))
    }
    function sendDots(m: jd.Mod, i: number) {
        if (!m) return
        const rows = rowsOf(i)
        // column by column, one byte per column (5 rows fit)
        const b = Buffer.create(5)
        for (let c = 0; c < 5; c++) {
            let col = 0
            for (let r = 0; r < 5; r++) if (rows[r] & (0x10 >> c)) col |= 1 << r
            b[c] = col
        }
        m.setRegBuf(0x2, b)
    }
    let randomRows: number[] = [1, 2, 4, 8, 16]
    function rowsOf(i: number): number[] {
        if (i < 5) return DOT_ROWS[i]
        return randomRows
    }
    function sendVibe(m: jd.Mod, i: number) {
        if (!m) return
        // pairs of (duration in 8 ms steps, strength)
        const pat = i == 0 ? [20, 200] : i == 1 ? [100, 255] : i == 2 ? [10, 255, 15, 0, 10, 255] : [10, 255, 10, 0, 10, 255, 10, 0, 10, 255, 20, 0, 30, 255, 10, 0, 30, 255, 10, 0, 30, 255]
        const b = Buffer.create(pat.length)
        for (let k = 0; k < pat.length; k++) b[k] = pat[k]
        m.command(0x80, b)
    }
    const BR = "a1b12c14d145e15f124g1245h125i24j245k13l123m134n1345o135p1234q12345r1235s234t2345u136v1236w2456x1346y13456z1356"
    function brailleBits(ch: string): number {
        const i = BR.indexOf(ch)
        if (i < 0) return 0
        let bits = 0
        for (let k = i + 1; k < BR.length; k++) {
            const c = BR.charCodeAt(k)
            if (c < 48 || c > 57) break
            bits |= 1 << (c - 49)
        }
        return bits
    }
    function brailleText(w: string): string {
        let s = ""
        for (let i = 0; i < w.length; i++) s += String.fromCharCode(0x2800 + brailleBits(w.charAt(i)))
        return s
    }

    // ------------------------------------------------------------
    export function draw(t: Image, e: cat.Entry, m: jd.Mod, x: number, y: number, w: number, h: number) {
        const s = st(e, m)
        const ms = control.millis()
        const T = t, X = x, Y = y
        t = ui.canvas(w, h)
        x = 0
        y = 0
        t.fillRect(x, y, w, h, 15)
        const sc = e.scene
        const cx = x + w / 2, cy = y + h / 2
        if (sc == "ledring") {
            const hue = g(s, 0, 0), br = g(s, 1, 6)
            const r = Math.min(30, h / 2 - 8)
            for (let i = 0; i < 12; i++) {
                const a = i * Math.PI / 6 + (hue == 13 ? ms / 800 : 0)
                const hh = hue == 13 ? i : hue
                t.fillCircle(cx - 20 + Math.cos(a) * r, cy + 4 + Math.sin(a) * r, 4, br == 0 ? 14 : HUE_P[hh])
            }
            ui.center(t, hue == 13 ? "rainbow" : HUE_N[hue], cx - 20, cy + 1, 1)
            ui.small(t, "bright", x + w - 36, y + 16, 13)
            for (let i = 0; i < 10; i++) t.fillRect(x + w - 30, y + h - 8 - i * 6, 14, 4, i < br ? 5 : 14)
        } else if (sc == "bulb") {
            const on = g(s, 0, 0), br = g(s, 1, 10)
            scenes.script(t, sc, on ? br / 10 : 0, 0, 0, 0, m, h)
            ui.small(t, on ? "ON " + br * 10 + "%" : "OFF", x + 4, y + h - 10, 1)
        } else if (sc == "traffic") {
            g(s, 0, 0); g(s, 1, 0); g(s, 2, 0); const sel = g(s, 3, 0); const run = g(s, 4, 0)
            if (run) {      // red -> red+yellow -> green -> yellow -> red
                const steps = [[1, 0, 0], [1, 1, 0], [0, 0, 1], [0, 1, 0]]
                const p = Math.idiv(ms - g(s, 5, ms), 1500) % 4
                if (p != g(s, 6, -1)) { s[6] = p; s[0] = steps[p][0]; s[1] = steps[p][1]; s[2] = steps[p][2]; sendTraffic(m, s) }
            }
            scenes.script(t, sc, 0, 0, 0, s[0] + s[1] * 2 + s[2] * 4, m, h)
            if (!run) t.drawCircle(cx, sel == 0 ? 26 : sel == 1 ? h / 2 + 6 : h - 16, 11, 1)
            else ui.small(t, "RUNNING", x + 4, y + h - 10, 5)
        } else if (sc == "seg7") {
            const n = g(s, 0, 42), counting = g(s, 1, 0)
            if (counting && ms - g(s, 2, ms) >= 1000) {
                s[2] = ms
                s[0] = n - 1
                sendNumber(m, s[0])
                if (s[0] <= 0) { s[1] = 0; sfx.done() }
            }
            seg(t, "" + Math.round(s[0]), x + 10, cy - 14)
            if (counting) ui.small(t, "COUNTDOWN", x + 4, y + h - 10, 5)
        } else if (sc == "dots") {
            const i = g(s, 0, 0)
            if (i == 5 && ms - g(s, 1, 0) < 30) randomRows = [Math.randomRange(0, 31), Math.randomRange(0, 31), Math.randomRange(0, 31), Math.randomRange(0, 31), Math.randomRange(0, 31)]
            const rows = rowsOf(i)
            for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++)
                t.fillCircle(x + 30 + c * 12, y + 22 + r * 12, 4, rows[r] & (0x10 >> c) ? 2 : 14)
            ui.print(t, DOTS[i], x + 100, cy, 1)
        } else if (sc == "lcd" || sc == "braille") {
            const i = g(s, 0, 0)
            t.fillRect(x + 8, cy - 18, w - 16, 30, 11)
            t.fillRect(x + 12, cy - 14, w - 24, 22, 10)
            if (sc == "lcd") ui.print(t, MSGS[i], x + 16, cy - 8, 15)
            else {
                const word = WORDS[i]
                for (let k = 0; k < word.length; k++) {
                    const b = brailleBits(word.charAt(k))
                    for (let d = 0; d < 6; d++)
                        t.fillRect(x + 17 + k * 16 + (d >= 3 ? 6 : 0), cy - 13 + (d % 3) * 7, 3, 3, b & (1 << d) ? 1 : 11)
                }
                ui.print(t, word, x + 16, cy + 16, 1)
            }
        } else if (sc == "player" || sc == "phone") {
            const i = g(s, 0, 0)
            const list = sc == "phone" ? VIB : e.key == "speech-synthesis" ? PHRASES : SOUNDS
            const active = ms - g(s, 1, -9999) < 1200
            if (sc == "phone") scenes.script(t, sc, active ? 1 : 0, 0, 0, 0, m, h)
            else {
                t.fillCircle(x + 26, cy, 12, 14)
                t.fillCircle(x + 26, cy, 5, active ? 5 : 13)
                if (active) for (let k = 1; k <= 3; k++) t.drawCircle(x + 26, cy, 12 + k * 5, 13)
            }
            for (let k = 0; k < list.length; k++) {
                const ly = y + 16 + k * 10
                if (ly > y + h - 10) break
                if (k == i) t.fillRect(x + 54, ly - 1, w - 58, 9, 9)
                ui.small(t, ui.fit(list[k], 17), x + 58, ly + 1, k == i ? 5 : 1)
            }
        } else if (sc == "piano") {
            const n = g(s, 0, 0), oct = g(s, 1, 1)
            const kw = 10, kx = x + 6, ky = y + 18, kh = h - 30
            const whites = [0, 2, 4, 5, 7, 9, 11, 12]
            const pressed = ms - g(s, 2, -9999) < 300
            for (let k = 0; k < 8; k++) {
                t.fillRect(kx + k * (kw + 1), ky, kw, kh, pressed && whites[k] == n ? 5 : 1)
                if (whites[k] == n) t.fillRect(kx + k * (kw + 1), ky + kh - 4, kw, 4, 2)
            }
            const blacks = [1, 3, 6, 8, 10], bpos = [0, 1, 3, 4, 5]
            for (let k = 0; k < 5; k++) {
                const bx = kx + bpos[k] * (kw + 1) + 6
                t.fillRect(bx, ky, 8, Math.idiv(kh * 3, 5), blacks[k] == n ? (pressed ? 5 : 2) : 15)
            }
            const tx = kx + 8 * (kw + 1) + 4
            t.fillRect(tx, ky, 30, 14, n == 13 ? 2 : 14)
            ui.small(t, "TUNE", tx + 4, ky + 4, 1)
            ui.print(t, n == 13 ? "tune" : NOTE_N[n] + (oct + 3), tx, ky + 22, 5)
            if (n < 13) ui.small(t, noteHz(n, oct) + " Hz", tx, ky + 34, 13)
        } else if (sc == "servo") {
            const a = g(s, 0, 0)
            scenes.script(t, sc, (a + 90) / 180, 0, 0, 0, m, h)
            ui.print(t, a + " deg", x + 4, y + h - 10, 5)
        } else if (sc == "fan") {
            const sp = g(s, 0, 0)
            scenes.script(t, sc, (sp + 10) / 20, 0, 0, 0, m, h)
            ui.print(t, (sp > 0 ? "+" : "") + sp * 10 + "%", x + w - 46, cy - 4, 1)
            ui.small(t, sp > 0 ? "forward" : sp < 0 ? "reverse" : "stopped", x + w - 46, cy + 8, 13)
        } else if (sc == "robot") {
            const l = g(s, 0, 0), r = g(s, 1, 0)
            g(s, 2, 0); g(s, 3, 0); g(s, 4, -Math.PI / 2)
            s[4] += (r - l) * 0.004
            s[2] += Math.cos(s[4]) * (l + r) * 0.05
            s[3] += Math.sin(s[4]) * (l + r) * 0.05
            const rw = w - 50, rh = h - 18
            s[2] = ui.clamp(s[2], -rw / 2 + 8, rw / 2 - 8); s[3] = ui.clamp(s[3], -rh / 2 + 8, rh / 2 - 8)
            t.drawRect(x + 4, y + 14, rw, rh, 13)
            const px = x + 4 + rw / 2 + s[2], py = y + 14 + rh / 2 + s[3]
            const a = s[4]
            t.fillCircle(px, py, 7, 8)
            t.drawLine(px, py, px + Math.cos(a) * 9, py + Math.sin(a) * 9, 5)
            ui.small(t, "L " + l * 10, x + w - 42, y + 24, 1)
            ui.small(t, "R " + r * 10, x + w - 42, y + 34, 1)
        } else if (sc == "relay" || sc == "solenoid") {
            let on = g(s, 0, 0)
            if (sc == "solenoid" && on && ms - g(s, 1, 0) > 400) { s[0] = 0; on = 0; if (m) m.setReg(0x1, "u8", [0]) }
            scenes.script(t, sc, on, 0, 0, 0, m, h)
            if (sc == "relay") ui.print(t, on ? "ON (click!)" : "OFF", x + 30, cy - 4, on ? 5 : 13)
            else ui.print(t, on ? "PULLED" : "released", x + 4, y + h - 10, 1)
        } else {
            ui.print(t, "Output module", x + 4, y + 16, 5)
            const lines = ui.wrap("Registers: " + cat.regs(e.i).split(";").join(", "), 25)
            for (let k = 0; k < lines.length && k < 7; k++) ui.small(t, lines[k], x + 4, y + 28 + k * 8, 1)
        }
        T.drawImage(t, X, Y)
    }

    // 7-segment digits
    const SEG = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f]
    function seg(t: Image, s: string, x: number, y: number) {
        while (s.length < 4) s = " " + s
        t.fillRect(x - 4, y - 4, 4 * 34 + 4, 38, 15)
        for (let d = 0; d < 4; d++) {
            const c = s.charAt(d)
            const bits = c == "-" ? 0x40 : c == " " ? 0 : SEG[c.charCodeAt(0) - 48]
            const dx = x + d * 34, w = 18, hh = 14
            const on = (b: number) => (bits & b) ? 2 : 14
            t.fillRect(dx + 3, y, w, 3, on(1))
            t.fillRect(dx + w + 3, y + 3, 3, hh, on(2))
            t.fillRect(dx + w + 3, y + hh + 6, 3, hh, on(4))
            t.fillRect(dx + 3, y + 2 * hh + 6, w, 3, on(8))
            t.fillRect(dx, y + hh + 6, 3, hh, on(16))
            t.fillRect(dx, y + 3, 3, hh, on(32))
            t.fillRect(dx + 3, y + hh + 3, w, 3, on(64))
        }
    }
}
