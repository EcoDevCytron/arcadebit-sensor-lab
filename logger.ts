// ============================================================
//  SENSOR:LAB - DATA LOGGER
//  Up to 4 channels (any sensor value), 8 sample rates,
//  live graph, review with cursor/zoom, statistics, one saved
//  recording in flash, and CSV export over USB serial.
// ============================================================

namespace logger {
    export const CAP = 480                 // samples per channel
    const RATES = [100, 200, 500, 1000, 2000, 5000, 10000, 60000]       // ms between samples
    const RATE_N = ["10 per s", "5 per s", "2 per s", "1 per s", "every 2 s", "every 5 s", "every 10 s", "every min"]
    const STOPS = [10, 30, 60, 300, 600, 1800, 3600, 0]       // seconds, 0 = until full
    const STOP_N = ["10 s", "30 s", "1 min", "5 min", "10 min", "30 min", "1 hour", "when full"]
    const COLS = [5, 10, 8, 2]

    export class Chan {
        constructor() { }
        m: jd.Mod = null
        f = 0
        name = ""
        unit = ""
        dec = 1
        lo = 0
        hi = 0
        s: graph.Series = null
        label(): string { return this.m || this.s ? this.name : "(none)" }
    }

    // the current recording
    export const ch: Chan[] = [new Chan(), new Chan(), new Chan(), new Chan()]
    export let rate = 1
    export let stopAt = 1
    export let usb = false
    export let count = 0
    export let startT = 0
    export let running = false
    export let paused = false
    let nextT = 0
    let pausedAt = 0

    export function used(): Chan[] { return ch.filter(c => !!c.s) }
    function setChan(c: Chan, m: jd.Mod, f: number) {
        c.m = m
        c.f = f
        if (m) {
            const e = m.e
            c.name = ui.fit(e.name, 14) + (e.width > 1 ? " " + e.field(f) : "")
            c.unit = e.unit
            c.dec = e.dec
            c.lo = e.lo
            c.hi = e.hi
        }
    }

    export function openWith(m: jd.Mod) {
        if (!running) {
            for (const c of ch) c.m = null
            const n = Math.min(4, Math.max(1, m.e.width))
            for (let i = 0; i < n; i++) setChan(ch[i], m, i)
        }
        app.push(running ? new RunScr() : new SetupScr())
    }
    export function open() { app.push(running ? new RunScr() : new SetupScr()) }

    function maxSeconds(): number {
        const full = Math.idiv(CAP * RATES[rate], 1000)
        return STOPS[stopAt] == 0 ? full : Math.min(full, STOPS[stopAt])
    }

    function begin() {
        let any = false
        for (const c of ch) {
            c.s = null
            if (c.m) { c.s = new graph.Series(CAP, true); any = true }
        }
        if (!any) { app.toast("Choose a sensor first"); sfx.denied(); return false }
        count = 0
        resetAxes()
        startT = control.millis()
        nextT = startT
        running = true
        paused = false
        if (usb) serial.writeLine(csvHeader())
        sfx.select()
        leds.show(leds.HEART)
        return true
    }
    export function stop() {
        running = false
        paused = false
        leds.clear()
        sfx.done()
    }
    function sample() {
        const vals: number[] = []
        let full = false
        for (const c of ch) {
            if (!c.s) continue
            const v = c.m && jd.mods.indexOf(c.m) >= 0 && c.m.fresh ? c.m.v(c.f) : NaN
            if (!c.s.push(v)) full = true
            vals.push(v)
        }
        if (full) { stop(); app.toast("Memory full - stopped"); return }
        if (usb) serial.writeLine(csvRow(count, vals))
        count++
        if (count >= CAP || (STOPS[stopAt] && (count - 1) * RATES[rate] >= STOPS[stopAt] * 1000)) stop()
    }
    export function update() {
        if (!running) return
        // keep the recorded modules streaming (jd only streams what a screen asks for)
        for (const c of ch) if (c.s && c.m) c.m.want(true)
        if (paused) return
        const now = control.millis()
        if (now >= nextT) {
            nextT += RATES[rate]
            if (nextT < now) nextT = now + RATES[rate]
            sample()
        }
    }
    export function sampleMs(): number { return RATES[rate] }

    // ---------------- CSV over USB ----------------
    function csvHeader(): string {
        let s = "time_s"
        for (const c of used()) s += "," + c.name + (c.unit ? " (" + c.unit + ")" : "")
        return s
    }
    function csvRow(i: number, vals: number[]): string {
        let s = ui.num(i * RATES[rate] / 1000, 1)
        for (const v of vals) s += "," + (isNaN(v) ? "" : "" + v)
        return s
    }
    export function exportCsv() {
        serial.writeLine("")
        serial.writeLine(csvHeader())
        const cs = used()
        for (let i = 0; i < count; i++) {
            const vals: number[] = []
            for (const c of cs) vals.push(c.s.get(i))
            serial.writeLine(csvRow(i, vals))
            if (i % 20 == 19) pause(5)
        }
        app.toast("Sent " + count + " rows")
    }

    // ---------------- save / load (one slot) ----------------
    // sl_logh: "rate|count|name;unit;dec;lo;hi|..."  sl_logd: float32 samples (downsampled to fit)
    export function saveLog() {
        const cs = used()
        if (!cs.length || !count) return
        let step = 1
        while (Math.idiv(count + step - 1, step) * cs.length * 4 > 3000) step++
        const n = Math.idiv(count + step - 1, step)
        const b = Buffer.create(n * cs.length * 4)
        for (let i = 0; i < n; i++)
            for (let k = 0; k < cs.length; k++)
                b.setNumber(NumberFormat.Float32LE, (i * cs.length + k) * 4, cs[k].s.get(i * step))
        let h = (RATES[rate] * step) + "|" + n
        for (const c of cs) h += "|" + c.name + ";" + c.unit + ";" + c.dec + ";" + c.lo + ";" + c.hi
        settings.writeString("sl_logh", h)
        settings.writeBuffer("sl_logd", b)
        app.toast(step > 1 ? "Saved (every " + step + "th sample)" : "Saved")
    }
    export function hasSaved(): boolean { return settings.exists("sl_logh") }
    export function loadLog(): boolean {
        const h = settings.readString("sl_logh")
        const b = settings.readBuffer("sl_logd")
        if (!h || !b) return false
        const p = h.split("|")
        const ms = parseInt(p[0]), n = parseInt(p[1])
        const nc = p.length - 2
        if (b.length < n * nc * 4) return false
        rate = RATES.indexOf(ms)
        if (rate < 0) { RATES.push(ms); RATE_N.push("saved"); rate = RATES.length - 1 }
        for (let k = 0; k < 4; k++) {
            const c = ch[k]
            c.m = null
            c.s = null
            if (k >= nc) continue
            const q = p[2 + k].split(";")
            c.name = q[0]; c.unit = q[1]; c.dec = parseInt(q[2]); c.lo = parseFloat(q[3]); c.hi = parseFloat(q[4])
            c.s = new graph.Series(Math.max(n, 1), true)
            for (let i = 0; i < n; i++) c.s.push(b.getNumber(NumberFormat.Float32LE, (i * nc + k) * 4))
        }
        count = n
        resetAxes()
        running = false
        return true
    }

    // ---------------- setup screen ----------------
    export class SetupScr extends app.Scr {
        constructor() { super() }
        sel = 0
        key(k: number) {
            const rows = 9
            if (k == app.K_UP || k == app.K_DOWN) { this.sel = (this.sel + (k == app.K_UP ? rows - 1 : 1)) % rows; sfx.move() }
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_LEFT || k == app.K_RIGHT) {
                const d = k == app.K_RIGHT ? 1 : -1
                if (this.sel == 4) rate = (rate + d + 8) % 8
                else if (this.sel == 5) stopAt = (stopAt + d + STOPS.length) % STOPS.length
                else if (this.sel == 6) usb = !usb
                else return
                sfx.move()
            } else if (k == app.K_A) {
                if (this.sel < 4) this.pick(this.sel)
                else if (this.sel == 6) usb = !usb
                else if (this.sel == 7) { if (begin()) app.replace(new RunScr()) }
                else if (this.sel == 8) {
                    if (loadLog()) app.replace(new ReviewScr())
                    else { app.toast("No saved recording"); sfx.denied() }
                }
                else sfx.move()
            } else if (k == app.K_MENU) app.push(new help.PagesScr("LOGGER HELP", help.LOGGER))
        }
        pick(i: number) {
            const names: string[] = ["(none)"]
            const mods: jd.Mod[] = [null]
            const fs: number[] = [0]
            for (const m of jd.sensors()) {
                const w = Math.min(m.e.width, 4)
                for (let f = 0; f < w; f++) {
                    names.push(ui.fit(m.e.name, 14) + (w > 1 ? " " + m.e.field(f) : "") + (m.virt ? " P" : ""))
                    mods.push(m); fs.push(f)
                }
            }
            if (names.length == 1) { app.toast("No sensors found"); sfx.denied() }
            app.menu("CHANNEL " + (i + 1), names, j => setChan(ch[i], mods[j], fs[j]))
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "DATA LOGGER", "SETUP")
            const labels = ["CH1", "CH2", "CH3", "CH4", "RATE", "STOP", "USB", "", ""]
            for (let r = 0; r < 9; r++) {
                const y = 15 + r * 10
                const sel = r == this.sel
                if (sel) t.fillRect(0, y - 1, ui.W, 10, 9)
                if (r < 4) {
                    t.fillRect(3, y + 1, 4, 6, COLS[r])
                    ui.print(t, labels[r], 10, y, 13)
                    ui.print(t, ui.fit(ch[r].m ? ch[r].name : "(none)", 19), 34, y, ch[r].m ? 1 : 14)
                } else if (r < 7) {
                    ui.print(t, labels[r], 10, y, 13)
                    const v = r == 4 ? RATE_N[rate] : r == 5 ? STOP_N[stopAt] : usb ? "send CSV live" : "off"
                    ui.print(t, "< " + v + " >", 46, y, sel ? 5 : 1)
                } else if (r == 7) ui.print(t, "> START RECORDING", 10, y, 10)
                else ui.print(t, "> OPEN SAVED RECORDING", 10, y, hasSaved() ? 8 : 14)
            }
            ui.small(t, "up to " + ui.secs(maxSeconds() * 1000) + ", " + CAP + " samples", 3, ui.bottom() - 7, 13)
            ui.footer(t, "A pick  L/R set  MENU help")
        }
    }

    // one y axis per channel (kept between frames so the chart is steady)
    const axes = [new graph.Axis(), new graph.Axis(), new graph.Axis(), new graph.Axis()]
    // the chart is drawn into an image and only drawn again when what it shows changes
    // (new samples, another window, zoom or focus); moving the cursor costs nothing
    let chartImg: Image = null
    let chartKey = ""
    let chartAt = 0
    function resetAxes() {
        for (const a of axes) a.reset()
        chartKey = ""
    }

    function drawChart(t: Image, x: number, y: number, w: number, h: number, from: number, n: number, focus: number, cursor: number) {
        const cs = used()
        t.drawRect(x - 1, y - 1, w + 2, h + 2, 14)
        let key = from + "," + n + "," + focus
        for (const c of cs) key += "," + ch.indexOf(c) + ":" + c.s.ver
        if (!chartImg || chartImg.width != w || chartImg.height != h) { chartImg = image.create(w, h); chartKey = "" }
        // while recording, new samples redraw it at most 4 times a second
        const now = control.millis()
        if (key != chartKey && (!running || !chartKey || now - chartAt >= 250)) {
            chartKey = key
            chartAt = now
            const g = chartImg
            g.fill(15)
            for (let i = 1; i < 4; i++) for (let gx = 0; gx < w; gx += 4) g.setPixel(gx, Math.idiv(h * i, 4), 14)
            // every line uses its own scale, so different units fit together
            for (let k = cs.length - 1; k >= 0; k--) {
                const c = cs[k]
                const st = graph.stats(c.s, from, n)
                if (!st.n) continue
                const idx = ch.indexOf(c)
                const r = axes[idx].fit(st.min, st.max, c.lo, c.hi)
                graph.line(g, c.s, from, Math.max(n, 2), r[0], r[1], 0, 0, w, h, focus < 0 || focus == k ? COLS[idx] : 14)
                if (focus == k) {
                    ui.small(g, ui.num(r[1], c.dec), 1, 1, COLS[idx])
                    ui.small(g, ui.num(r[0], c.dec), 1, h - 6, COLS[idx])
                }
            }
        }
        t.drawImage(chartImg, x, y)
        if (cursor >= 0 && n > 1) {
            const cx = x + Math.idiv((cursor - from) * (w - 1), Math.max(1, n - 1))
            for (let yy = y; yy < y + h; yy += 2) t.setPixel(cx, yy, 1)
        }
    }

    // ---------------- recording screen ----------------
    export class RunScr extends app.Scr {
        constructor() { super() }
        key(k: number) {
            if (k == app.K_A && running) {
                paused = !paused
                if (paused) pausedAt = control.millis()
                else nextT += control.millis() - pausedAt
                sfx.click()
            } else if (k == app.K_B) {
                if (running) app.menu("STOP RECORDING?", ["Keep recording", "Stop and review", "Leave it running"], i => {
                    if (i == 1) { stop(); app.replace(new ReviewScr()) }
                    else if (i == 2) app.pop()
                })
                else { app.pop(); sfx.back() }
            } else if (k == app.K_MENU && !running) app.replace(new ReviewScr())
        }
        tick() { if (!running && count && app.top() == this) app.replace(new ReviewScr()) }
        draw(t: Image) {
            t.fill(15)
            const el = count ? (count - 1) * RATES[rate] : 0
            ui.header(t, paused ? "PAUSED" : "RECORDING", ui.secs(el))
            if (!paused && Math.idiv(control.millis(), 500) % 2) t.fillCircle(ui.W - 46, 5, 3, 2)
            const cs = used()
            const n = count
            drawChart(t, 2, 14, ui.W - 4, ui.bottom() - 16 - cs.length * 8 - 4, 0, Math.max(n, 2), -1, -1)
            let y = ui.bottom() - cs.length * 8 - 2
            for (const c of cs) {
                const idx = ch.indexOf(c)
                const v = n ? c.s.get(n - 1) : NaN
                ui.small(t, ui.fit(c.name, 13), 3, y, COLS[idx])
                ui.right(t, ui.num(v, c.dec) + " " + c.unit, ui.W - 2, y, 1)
                y += 8
            }
            ui.footer(t, (paused ? "A resume" : "A pause") + "  B stop  " + n + "/" + CAP)
        }
    }

    // ---------------- review screen ----------------
    export class ReviewScr extends app.Scr {
        constructor() { super() }
        cur = 0
        zoom = 0
        focus = 0
        enter() { this.cur = Math.max(0, count - 1) }
        window(): number {
            let n = count
            for (let i = 0; i < this.zoom; i++) n = Math.idiv(n, 2)
            return Math.max(8, Math.min(count, n))
        }
        key(k: number) {
            if (k == app.K_LEFT || k == app.K_RIGHT) this.cur = ui.clamp(this.cur + (k == app.K_RIGHT ? 1 : -1) * Math.max(1, Math.idiv(this.window(), 40)), 0, Math.max(0, count - 1))
            else if (k == app.K_UP || k == app.K_DOWN) { this.zoom = ui.clamp(this.zoom + (k == app.K_UP ? 1 : -1), 0, 5); sfx.move() }
            else if (k == app.K_A) { this.focus = (this.focus + 1) % Math.max(1, used().length); sfx.move() }
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_MENU) {
                app.menu("RECORDING", ["Statistics", "Send CSV over USB", "Save to memory", "New recording", "Close"], i => {
                    if (i == 0) app.push(new StatsScr())
                    else if (i == 1) exportCsv()
                    else if (i == 2) saveLog()
                    else if (i == 3) app.replace(new SetupScr())
                    else app.pop()
                })
            }
        }
        draw(t: Image) {
            t.fill(15)
            const cs = used()
            ui.header(t, "REVIEW", count + " samples")
            if (!count || !cs.length) { ui.print(t, "nothing recorded", 20, 50, 13); ui.footer(t, "B back"); return }
            const win = this.window()
            let from = ui.clamp(this.cur - Math.idiv(win, 2), 0, Math.max(0, count - win))
            const gh = ui.bottom() - 16 - 22
            drawChart(t, 2, 14, ui.W - 4, gh, from, win, this.focus, this.cur)
            const c = cs[this.focus % cs.length]
            const idx = ch.indexOf(c)
            const y = 16 + gh
            ui.small(t, "t=" + ui.num(this.cur * RATES[rate] / 1000, 1) + "s", 3, y, 13)
            ui.small(t, ui.fit(c.name, 16), 52, y, COLS[idx])
            ui.print(t, ui.num(c.s.get(this.cur), c.dec) + " " + c.unit, 3, y + 8, 1)
            const st = graph.stats(c.s, 0, count)
            ui.small(t, "min " + ui.num(st.min, c.dec) + " max " + ui.num(st.max, c.dec), 70, y + 9, 13)
            ui.footer(t, "L/R cur U/D zoom A ch MENU")
        }
    }

    export class StatsScr extends app.Scr {
        constructor() { super() }
        key(k: number) { if (k == app.K_B || k == app.K_A) { app.pop(); sfx.back() } }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "STATISTICS", ui.secs((count - 1) * RATES[rate]))
            let y = 15
            for (const c of used()) {
                const st = graph.stats(c.s, 0, count)
                ui.print(t, ui.fit(c.name, 20), 3, y, COLS[ch.indexOf(c)])
                ui.small(t, "min " + ui.num(st.min, c.dec) + " max " + ui.num(st.max, c.dec) + " " + c.unit, 6, y + 10, 1)
                ui.small(t, "avg " + ui.num(st.avg, c.dec) + " range " + ui.num(st.max - st.min, c.dec), 6, y + 17, 1)
                y += 25
            }
            ui.small(t, count + " samples, " + RATE_N[rate], 3, ui.bottom() - 8, 13)
            ui.footer(t, "B back")
        }
    }

    export function init() {
        app.onFrame(update)
    }
}
