// ============================================================
//  SENSOR:LAB - animated scenes
//  Each scene is a small drawing script (content/scenes.js,
//  stored compressed in catdata.ts). This file compiles a script
//  once into a number list and runs it every frame, plus a few
//  extras that need real code (colour names, keypad, clock...).
// ============================================================

namespace scenes {
    const VARS = "fghFGHascrpuvw"
    let curName = ""
    let prog: number[] = []
    let texts: string[] = []
    let acc: number[] = []
    let lastMs = 0
    let beepT = 0
    const vv: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    let H = 80

    // ---------------- compiler ----------------
    function pexpr(tok: string) {
        let i = 0, kind = 0, base = 0
        const terms: number[] = []
        const c0 = tok.charAt(0)
        if (c0 == "B") { kind = 1; i = 1 }
        else if (c0 == "M") { kind = 2; i = 1 }
        while (i < tok.length) {
            let sign = 1
            const ch = tok.charAt(i)
            if (ch == "+") i++
            else if (ch == "-") { sign = -1; i++ }
            let n = 0, digits = 0
            while (i < tok.length) {
                const d = tok.charCodeAt(i) - 48
                if (d < 0 || d > 9) break
                n = n * 10 + d; digits++; i++
            }
            const vi = i < tok.length ? VARS.indexOf(tok.charAt(i)) : -1
            if (vi >= 0) {
                terms.push(vi)
                terms.push(sign * (digits ? n : 1))
                i++
            } else base += sign * n
        }
        prog.push(kind); prog.push(base); prog.push(terms.length >> 1)
        for (const t of terms) prog.push(t)
    }
    function compile(name: string) {
        curName = name
        prog = []
        texts = []
        acc = []
        const i = cat.SCENES.split("|").indexOf(name)
        if (i < 0) return
        const lines = cat.str(cat.S0 + i).split("\n")
        for (const line of lines) {
            if (!line) continue
            const tk = line.split(" ")
            let k = 0
            const conds: number[] = []
            while (k < tk.length && tk[k].charAt(0) == "?") {
                const c = tk[k]
                const types = "GHAbek"
                let type = types.indexOf(c.charAt(1)) + 1
                const r = c.substr(type ? 2 : 1).split("-")
                conds.push(type); conds.push(parseInt(r[0])); conds.push(r.length > 1 ? parseInt(r[1]) : 0)
                k++
            }
            const op = tk[k++]
            prog.push(op.charCodeAt(0))
            prog.push(conds.length / 3)
            for (const c of conds) prog.push(c)
            if (op == "M" || op == "G") prog.push(0)
            else {
                const cs = tk[k++].split("/")
                prog.push(cs.length)
                for (const c of cs) prog.push(parseInt(c))
            }
            const hasText = op == "!" || op == "S" || op == "P"
            const nargs = op == "!" ? 0 : hasText ? 2 : tk.length - k
            prog.push(nargs)
            for (let a = 0; a < nargs; a++) pexpr(tk[k++])
            if (hasText) { prog.push(texts.length); texts.push(tk.slice(k).join(" ").split("_").join(" ")) }
            else prog.push(-1)
        }
    }

    // ---------------- runner ----------------
    function ev(p: number): number {
        const kind = prog[p], n = prog[p + 2]
        let v = prog[p + 1] + (kind == 1 ? H : kind == 2 ? H >> 1 : 0)
        for (let i = 0; i < n; i++) v += vv[prog[p + 3 + i * 2]] * prog[p + 4 + i * 2]
        return v
    }
    function band(x: number, n: number): number { return ui.clamp(Math.floor(x * n), 0, n - 1) }

    function run(t: Image, m: jd.Mod, raw0: number, ms: number, dt: number) {
        let p = 0, opi = 0
        const a: number[] = [0, 0, 0, 0, 0, 0]
        while (p < prog.length) {
            const op = prog[p++]
            const nc = prog[p++]
            let show = true
            for (let i = 0; i < nc; i++) {
                const type = prog[p], lo = prog[p + 1], hi = prog[p + 2]
                p += 3
                if (type <= 3) {
                    const x = (type == 3 ? vv[6] : vv[type]) * 100
                    if (x < lo || x >= hi) show = false
                } else if (type == 4) { if (Math.idiv(ms, lo) % 2) show = false }
                else if (type == 5) { if (!m || m.evCode != lo || ms - m.evT > 1500) show = false }
                else if ((raw0 & lo) == 0) show = false
            }
            const ncol = prog[p++]
            const c = ncol ? prog[p + band(vv[0], ncol)] : 0
            p += ncol
            const na = prog[p++]
            for (let i = 0; i < na; i++) {
                if (i < 6) a[i] = ev(p)
                p += 3 + prog[p + 2] * 2
            }
            const ti = prog[p++]
            if (op == 88) {           // X: rotors keep turning
                while (acc.length <= opi) acc.push(0)
                acc[opi] += a[5] * dt / 1000
            }
            if (show) {
                switch (op) {
                    case 82: t.fillRect(a[0], a[1], a[2], a[3], c); break                     // R
                    case 79: t.drawRect(a[0], a[1], a[2], a[3], c); break                     // O
                    case 67: t.fillCircle(a[0], a[1], a[2], c); break                         // C
                    case 81: t.drawCircle(a[0], a[1], a[2], c); break                         // Q
                    case 76: t.drawLine(a[0], a[1], a[2], a[3], c); break                     // L
                    case 84: t.fillTriangle(a[0], a[1], a[2], a[3], a[4], a[5], c); break     // T
                    case 83: ui.small(t, texts[ti], a[0], a[1], c); break                     // S
                    case 80: ui.print(t, texts[ti], a[0], a[1], c); break                     // P
                    case 78: needle(t, a[0], a[1], a[2], (a[3] + a[4] * a[5]) * Math.PI / 180, c); break   // N
                    case 88: rotor(t, a, acc[opi], c); break                                 // X
                    case 68: drops(t, a, ms, c); break                                       // D
                    case 75:                                                                 // K cloud
                        t.fillCircle(a[0], a[1], 5, c); t.fillCircle(a[0] + 6, a[1] - 3, 6, c)
                        t.fillCircle(a[0] + 12, a[1], 5, c); t.fillRect(a[0], a[1], 12, 5, c)
                        break
                    case 89:                                                                 // Y tree
                        t.fillRect(a[0] - 1, a[1] - 12, 3, 12, 7)
                        t.fillCircle(a[0], a[1] - 16, 7, c)
                        break
                    case 85:                                                                 // U person
                        t.fillCircle(a[0], a[1] - 22, 4, c); t.fillRect(a[0] - 3, a[1] - 17, 7, 10, c)
                        t.fillRect(a[0] - 3, a[1] - 7, 2, 7, c); t.fillRect(a[0] + 2, a[1] - 7, 2, 7, c)
                        break
                    case 77: {                                                               // M level bars
                        const lit = Math.round(vv[0] * a[2])
                        for (let i = 0; i < a[2]; i++)
                            t.fillRect(a[0] + i * 3, a[1] - i * 4 - 4, 2, i * 4 + 4, i < lit ? (i * 10 < a[2] * 4 ? 10 : i * 10 < a[2] * 7 ? 5 : 2) : 14)
                        break
                    }
                    case 71: dial(t, a[0], a[1], a[2]); break                                 // G
                    case 33: {                                                               // ! status
                        const ts = texts[ti].split("/")
                        ui.tag(t, 2, 2, ts[band(vv[0], ts.length)], c)
                        break
                    }
                }
            }
            opi++
        }
    }
    function needle(t: Image, x: number, y: number, len: number, an: number, c: number) {
        const ex = x + Math.cos(an) * len, ey = y + Math.sin(an) * len
        t.drawLine(x, y, ex, ey, c)
        t.drawLine(x + 1, y, ex + 1, ey, c)
    }
    function rotor(t: Image, a: number[], phase: number, c: number) {
        const n = Math.max(1, a[4])
        for (let i = 0; i < n; i++) {
            const an = (phase + i * 360 / n) * Math.PI / 180
            const cs = Math.cos(an), sn = Math.sin(an)
            t.drawLine(a[0] + cs * a[2], a[1] + sn * a[2], a[0] + cs * a[3], a[1] + sn * a[3], c)
        }
    }
    function drops(t: Image, a: number[], ms: number, c: number) {
        const w = Math.round(a[2]), h = Math.round(a[3]), sp = a[5]
        if (w <= 0 || h <= 0) return
        for (let i = 0; i < a[4]; i++) {
            let px = a[0] + (i * 37 + i * i * 11) % w
            let py = a[1] + (i * 23 + i * i * 7) % h
            if (sp > 0) { py = a[1] + (i * 23 + Math.idiv(ms * sp, 1000)) % h; t.drawLine(px, py, px, py + 2, c) }
            else if (sp < 0) { px = a[0] + (i * 37 - Math.idiv(ms * sp, 1000)) % w; t.drawLine(px, py, px + 4, py, c) }
            else if ((Math.idiv(ms, 300) + i) % 3) t.setPixel(px, py, c)
        }
    }
    function dial(t: Image, cx: number, cy: number, r: number) {
        t.fillCircle(cx, cy, r, 14)
        t.drawCircle(cx, cy, r, 13)
        for (let i = 0; i <= 10; i++) {
            const an = (135 + 27 * i) * Math.PI / 180
            t.drawLine(cx + Math.cos(an) * (r - 4), cy + Math.sin(an) * (r - 4), cx + Math.cos(an) * (r - 1), cy + Math.sin(an) * (r - 1), 1)
        }
    }

    function frameDt(ms: number): number {
        const dt = lastMs ? Math.min(100, ms - lastMs) : 20
        lastMs = ms
        return dt
    }
    // runs a script with values f, g, h (0..1) and the raw first value (bit tests)
    export function script(t: Image, name: string, f: number, g: number, hh: number, raw0: number, m: jd.Mod, h: number) {
        const ms = control.millis()
        const dt = frameDt(ms)
        if (name != curName) compile(name)
        H = h
        vv[0] = f; vv[1] = g; vv[2] = hh
        vv[3] = f * 2 - 1; vv[4] = g * 2 - 1; vv[5] = hh * 2 - 1
        vv[6] = Math.abs(vv[3])
        vv[7] = Math.sin(ms * Math.PI / 1000); vv[8] = Math.cos(ms * Math.PI / 1000)
        vv[9] = (ms % 1000) / 1000
        run(t, m, raw0, ms, dt)
    }

    // ---------------- sensor scenes ----------------
    export function draw(t: Image, e: cat.Entry, vals: number[], m: jd.Mod, x: number, y: number, w: number, h: number) {
        const ms = control.millis()
        const T = t
        t = ui.canvas(w, h)
        const nv = (i: number) => vals.length > i && !isNaN(vals[i]) ? ui.norm(vals[i], e.lo, e.hi) : 0.5
        for (let i = 0; i < 3; i++) vv[11 + i] = nv(4 + i)
        // heart beat pulse from the value in bpm
        const v0 = vals.length ? vals[0] : NaN
        const per = 60000 / (e.key == "heart-rate" && !isNaN(v0) ? Math.max(30, v0) : 70)
        const ph = (ms % per) / per
        vv[10] = ph < 0.15 ? 1 - ph / 0.15 : 0
        script(t, e.scene, nv(0), nv(1), nv(2), isNaN(v0) ? 0 : v0, m, h)
        extras(t, e, vals, m, w, h, ms)
        T.drawImage(t, x, y)
    }

    function extras(t: Image, e: cat.Entry, vals: number[], m: jd.Mod, w: number, h: number, ms: number) {
        const s = e.scene
        const v0 = vals.length ? vals[0] : NaN
        if (s == "color") {
            if (vals.length < 3) return
            const near = nearest(vals[0], vals[1], vals[2])
            t.fillRect(22, 34, 46, h - 42, near)
            ui.tag(t, 2, 2, colorName(vals[0], vals[1], vals[2]), near == 15 ? 13 : near)
            return
        }
        if (s == "keypad") {
            const labels = "123A456B789C*0#D"
            for (let i = 0; i < 16; i++) {
                const on = vals.indexOf(i) >= 0
                const kx = 48 + (i % 4) * 16, ky = 14 + Math.idiv(i, 4) * 15
                t.fillRect(kx + 1, ky + 1, 14, 13, on ? 5 : 14)
                ui.print(t, labels.charAt(i), kx + 6, ky + 4, on ? 15 : 1)
            }
            ui.tag(t, 2, 2, vals.length ? "KEY " + labels.charAt(vals[0]) : "NO KEY", vals.length ? 5 : 13)
            return
        }
        if (s == "touch") {
            const n = Math.max(4, vals.length)
            const pw = Math.idiv(w - 20, n)
            let any = false
            for (let i = 0; i < n; i++) {
                const on = vals.length > i && vals[i] > 300
                if (on) any = true
                t.fillRect(12 + i * pw, 24, pw - 4, h - 38, on ? 10 : 14)
            }
            ui.tag(t, 2, 2, any ? "TOUCH!" : "NO TOUCH", any ? 10 : 13)
            return
        }
        if (s == "clock") {
            const two = (n: number) => (n < 10 ? "0" : "") + Math.round(n)
            if (vals.length > 6) {
                ui.print(t, two(vals[4]) + ":" + two(vals[5]) + ":" + two(vals[6]), 96, (h >> 1) - 6, 1)
                ui.small(t, vals[0] + "-" + two(vals[1]) + "-" + two(vals[2]), 96, (h >> 1) + 6, 13)
            }
            return
        }
        if (s == "dist" && m && sfx.on && !isNaN(v0) && v0 < 40) {
            const period = v0 < 15 ? 120 : 200 + Math.round(v0 * 25)
            if (ms - beepT > period) { beepT = ms; sfx.beep(v0 < 15 ? 1400 : 1000) }
        }
        if ((s == "button" || s == "switch") && m) {
            ui.small(t, "presses " + lab.count(m, 1), 96, h - 20, 1)
            if (m.evT && ms - m.evT < 1500) ui.small(t, cat.eventName(m.ci, m.evCode).toUpperCase() + "!", 96, h - 12, 5)
        }
        if (e.kind == cat.K_MULTI && s != "gamepad" && s != "xy") {
            let line = ""
            for (let i = 0; i < Math.min(3, vals.length); i++) line += e.field(i) + " " + ui.num(vals[i], e.dec) + "  "
            t.fillRect(0, h - 9, line.length * 6, 9, 15)
            ui.small(t, line, 2, h - 7, 1)
        } else if (!isNaN(v0) && s != "xy" && s != "gamepad") {
            const str = ui.num(v0, e.dec) + (e.unit ? " " + e.unit : "")
            const sw = str.length * 6 + 4
            t.fillRect(w - sw - 2, 2, sw, 10, 15)
            ui.print(t, str, w - sw, 3, 1)
        }
        if (s == "gauge") {
            ui.big(t, isNaN(v0) ? "--" : ui.num(v0, Math.min(e.dec, 1)), 124, (h >> 1) - 4, 1)
            if (e.kind != cat.K_SYSTEM) ui.tag(t, 2, 2, e.name.toUpperCase(), 5)
        }
    }

    export function colorName(r: number, g: number, b: number): string {
        const mx = Math.max(r, Math.max(g, b)), mn = Math.min(r, Math.min(g, b))
        if (mx < 12) return "BLACK"
        if (mx - mn < mx * 0.2) return mx > 60 ? "WHITE" : "GREY"
        if (r >= g && r >= b) return g > r * 0.75 ? "YELLOW" : g > r * 0.4 ? "ORANGE" : b > r * 0.6 ? "PINK" : "RED"
        if (g >= r && g >= b) return b > g * 0.8 ? "CYAN" : r > g * 0.75 ? "YELLOW" : "GREEN"
        return r > b * 0.6 ? "PURPLE" : g > b * 0.8 ? "CYAN" : "BLUE"
    }
    function nearest(r: number, g: number, b: number): number {
        const i = ["BLACK", "WHITE", "GREY", "YELLOW", "ORANGE", "PINK", "RED", "CYAN", "GREEN", "PURPLE", "BLUE"].indexOf(colorName(r, g, b))
        return i >= 0 ? [15, 1, 13, 5, 4, 12, 2, 6, 10, 12, 8][i] : 13
    }
}
