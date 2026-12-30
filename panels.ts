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

    export function keys(e: cat.Entry): string {
        switch (e.scene) {
            case "ledring": return "L/R hue U/D bright A send"
            case "traffic": return "U/D light A switch R run"
            case "piano": return "L/R note U/D octave A play"
            case "servo": return "L/R turn  A centre"
            case "fan": return "U/D speed  A stop"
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
        } else {
            ui.print(t, "Output module", x + 4, y + 16, 5)
            const lines = ui.wrap("Registers: " + cat.regs(e.i).split(";").join(", "), 25)
            for (let k = 0; k < lines.length && k < 7; k++) ui.small(t, lines[k], x + 4, y + 28 + k * 8, 1)
        }
        T.drawImage(t, X, Y)
    }
}
