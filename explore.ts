// ============================================================
//  SENSOR:LAB - EXPLORE: live list of modules + module screen
// ============================================================

namespace explore {
    export function valueText(m: jd.Mod): string {
        if (!m.e) return ""
        if (m.e.isOutput) return "output"
        if (!m.readable) return m.evN ? m.evN + " events" : ""
        if (!m.vals.length) return "..."
        if (m.e.scene == "color") return scenes.colorName(m.v(0), m.v(1), m.v(2))
        return ui.num(m.v(0), Math.min(m.e.dec, 2)) + (m.e.unit ? " " + m.e.unit : "")
    }

    export class ListScr extends app.Scr {
        constructor() { super() }
        list = new ui.List(1)
        mods: jd.Mod[] = []
        ver = -1
        empty: string[] = null
        tick() {
            if (this.ver != jd.version) {
                this.ver = jd.version
                this.mods = jd.visible()
                this.list.keep(this.mods.length)
            }
            // only the rows on screen need readings, and 2 a second is enough
            for (let r = 0; r < this.list.rows; r++) {
                const i = this.list.top + r
                if (i >= this.mods.length) break
                this.mods[i].want(false)
            }
        }
        key(k: number) {
            const n = this.mods.length
            if (k == app.K_UP || k == app.K_DOWN) { this.list.move(k == app.K_UP ? -1 : 1, n); sfx.move() }
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A && n) { sfx.select(); app.push(new ModScr(this.mods[this.list.sel])) }
            else if (k == app.K_MENU || (k == app.K_A && !n)) {
                app.menu("EXPLORE", ["Add practice module", "Identify all modules", "How to connect"], i => {
                    if (i == 0) app.push(new pract.PickScr())
                    else if (i == 1) { for (const d of jacdac.bus.devices) if (d != jacdac.bus.selfDevice) jd.identify(d); app.toast("Look for blinking LEDs!") }
                    else help.open(1)
                })
            }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "EXPLORE", jd.deviceCount + " dev")
            const y0 = ui.TOP + 2
            this.list.rows = Math.idiv(ui.bottom() - y0, 12)
            this.list.keep(this.mods.length)
            if (!this.mods.length) {
                if (!this.empty) this.empty = ui.wrap("No modules yet. Plug a Jacdac module into the ARCADE:BIT, or press A to add a PRACTICE module.", 24)
                const lines = this.empty
                for (let i = 0; i < lines.length; i++) ui.print(t, lines[i], 8, 30 + i * 11, 1)
                // a little cable picture
                t.fillRect(20, 92, 30, 8, 13); t.fillRect(50, 95, 50, 2, 14); t.fillRect(100, 92, 30, 8, 10)
            }
            for (let r = 0; r < this.list.rows; r++) {
                const i = this.list.top + r
                if (i >= this.mods.length) break
                const m = this.mods[i]
                const y = y0 + r * 12
                const sel = i == this.list.sel
                if (sel) t.fillRect(0, y - 1, ui.W - 3, 12, 9)
                t.fillRect(2, y + 1, 4, 8, m.e ? ui.groupColor(m.e.group) : 13)
                const val = valueText(m)
                const room = 25 - val.length - (m.virt ? 2 : 0)
                ui.print(t, ui.fit(m.name, Math.max(6, room)), 9, y + 1, sel ? 5 : 1)
                ui.right(t, val, ui.W - 5, y + 1, m.fresh || !m.readable ? 10 : 13)
                if (m.virt) ui.small(t, "P", 9 + Math.min(m.name.length, Math.max(6, room)) * 6 + 2, y + 2, 12)
            }
            this.list.scrollbar(t, ui.W - 3, y0, ui.bottom() - y0, this.mods.length)
            ui.footer(t, this.mods.length ? "A open  MENU more  B back" : "A add practice  B back")
        }
    }

    // ---------------- one module ----------------
    export class ModScr extends app.Scr {
        tabs: string[]
        tab = 0
        hist: graph.Series[] = []
        axis = new graph.Axis()
        frozen = false
        lastSample = 0
        gone = false
        info: string[] = null       // INFO text, wrapped once (it was decoded and wrapped every frame)
        regText: string[] = null    // DATA tab of an output: registers and commands, split once
        cmdText: string = null
        constructor(public m: jd.Mod) {
            super()
            const e = m.e
            if (e && e.isOutput) this.tabs = ["CONTROL", "DATA", "INFO"]
            else if (m.readable && e.scene) this.tabs = ["SCENE", "GRAPH", "DATA", "INFO"]
            else if (m.readable) this.tabs = ["GRAPH", "DATA", "INFO"]
            else this.tabs = ["DATA", "INFO"]
            const nf = m.readable ? Math.min(3, Math.max(1, e.width)) : 0
            for (let i = 0; i < nf; i++) this.hist.push(new graph.Series(150, false))
        }
        get cur(): string { return this.tabs[this.tab] }
        tick() {
            if (!this.gone && jd.mods.indexOf(this.m) < 0) { this.gone = true; app.toast("Module unplugged") }
            this.m.want(true)
            const now = control.millis()
            if (!this.frozen && now - this.lastSample >= 100 && this.m.vals.length) {
                this.lastSample = now
                for (let i = 0; i < this.hist.length; i++) this.hist[i].push(this.m.v(i))
            }
        }
        key(k: number) {
            const m = this.m, v = practice.forMod(m)
            if (k == app.K_B) { app.pop(); sfx.back(); return }
            if (k == app.K_MENU) { this.openMenu(); return }
            if (this.cur == "CONTROL") { panels.key(m.e, m, k); return }
            if (k == app.K_LEFT || k == app.K_RIGHT) {
                this.tab = (this.tab + (k == app.K_RIGHT ? 1 : this.tabs.length - 1)) % this.tabs.length
                sfx.move()
                return
            }
            if (v && (k == app.K_UP || k == app.K_DOWN)) { v.nudge(k == app.K_UP ? 0.05 : -0.05); return }
            if (k == app.K_A) {
                if (this.cur == "GRAPH") { this.frozen = !this.frozen; sfx.click() }
                else if (v) { v.auto = !v.auto; app.toast(v.auto ? "Auto wave ON" : "Auto wave OFF") }
            }
        }
        openMenu() {
            const m = this.m, v = practice.forMod(m)
            const items: string[] = []
            const acts: number[] = []
            for (let i = 0; i < this.tabs.length; i++) { items.push("Show " + this.tabs[i]); acts.push(i) }
            if (m.readable) { items.push("Log this sensor"); acts.push(100) }
            if (!m.virt) { items.push("Identify (blink LED)"); acts.push(101) }
            if (m.e && m.e.les >= 0) { items.push("Lesson"); acts.push(102) }
            if (v && !m.e.isOutput) {
                items.push(v.auto ? "Auto wave OFF" : "Auto wave ON"); acts.push(103)
                if (cat.evs(m.ci)) { items.push("Send an event"); acts.push(104) }
            }
            if (v) { items.push("Remove practice module"); acts.push(105) }
            app.menu(ui.fit(m.name, 22), items, i => {
                const a = acts[i]
                if (a < 100) this.tab = a
                else if (a == 100) logger.openWith(m)
                else if (a == 101) { jd.identify(m.dev); app.toast("Look for the blinking LED") }
                else if (a == 102) learn.openLesson(m.e.les)
                else if (a == 103) v.auto = !v.auto
                else if (a == 104) {
                    const evs = cat.evs(m.ci).split(",")
                    app.menu("Send event", evs.map(s => s.substr(s.indexOf(":") + 1)), j => {
                        v.sendEvent(parseInt(evs[j]))
                    })
                }
                else if (a == 105) { practice.remove(m.ci); app.pop() }
            })
        }
        draw(t: Image) {
            const m = this.m, e = m.e
            t.fill(15)
            ui.header(t, m.name, m.virt ? "PRACTICE" : m.short)
            // tabs
            let x = 1
            for (let i = 0; i < this.tabs.length; i++) {
                const w = this.tabs[i].length * 6 + 6
                t.fillRect(x, 12, w, 10, i == this.tab ? 8 : 14)
                ui.print(t, this.tabs[i], x + 3, 13, i == this.tab ? 15 : 13)
                x += w + 2
            }
            const y = 23, h = ui.bottom() - y
            const cur = this.cur
            if (cur == "SCENE") scenes.draw(t, e, m.vals, m, 0, y, ui.W, h)
            else if (cur == "CONTROL") panels.draw(t, e, m, 0, y, ui.W, h)
            else if (cur == "GRAPH") this.drawGraph(t, y, h)
            else if (cur == "DATA") this.drawData(t, y)
            else this.drawInfo(t, y)
            if (this.gone) ui.tag(t, 2, ui.bottom() - 11, "UNPLUGGED", 2)
            const v = practice.forMod(m)
            let hint = "L/R tabs  MENU more  B back"
            if (cur == "CONTROL") hint = panels.keys(e)
            else if (cur == "GRAPH") hint = "A " + (this.frozen ? "run" : "freeze") + "  L/R tabs  MENU more"
            else if (v) hint = "U/D set  A auto  MENU more"
            ui.footer(t, hint)
        }
        drawGraph(t: Image, y: number, h: number) {
            const m = this.m, e = m.e
            const gx = 2, gw = ui.W - 4, gh = h - 12
            if (!this.hist.length || !this.hist[0].n) { ui.print(t, "waiting for data...", 10, y + 30, 13); return }
            let lo = 1e30, hi = -1e30
            for (const s of this.hist) {
                const st = graph.stats(s, 0, s.n)
                if (st.n) { lo = Math.min(lo, st.min); hi = Math.max(hi, st.max) }
            }
            const r = this.axis.fit(lo, hi, e.lo, e.hi)
            graph.frame(t, gx, y + 1, gw, gh, r[0], r[1], e.dec)
            const cols = [5, 10, 8]
            for (let i = 0; i < this.hist.length; i++) graph.line(t, this.hist[i], 0, this.hist[i].n, r[0], r[1], gx, y + 1, gw, gh, this.hist.length == 1 ? 5 : cols[i])
            let tx = 2
            for (let i = 0; i < this.hist.length; i++) {
                const s = (this.hist.length > 1 ? e.field(i) + " " : "") + ui.num(m.v(i), e.dec)
                ui.small(t, s, tx, y + gh + 4, this.hist.length == 1 ? 5 : cols[i])
                tx += s.length * 6 + 6
            }
            ui.small(t, e.unit + "  last 15s", ui.W - 6 * (e.unit.length + 11), y + gh + 4, 13)
            if (this.frozen) ui.tag(t, ui.W - 44, y + 3, "FROZEN", 4)
        }
        drawData(t: Image, y: number) {
            const m = this.m, e = m.e
            let yy = y + 2
            if (m.readable) {
                const n = Math.min(m.vals.length, 7)
                for (let i = 0; i < n; i++) {
                    ui.print(t, ui.fit(e.field(i), 8), 4, yy, 13)
                    ui.print(t, ui.num(m.v(i), e.dec) + " " + e.unit, 58, yy, 1)
                    yy += 10
                }
                if (!n) { ui.print(t, "no reading yet", 4, yy, 13); yy += 10 }
                ui.small(t, "format " + e.fmt + "  x" + e.mul, 4, yy + 1, 13)
                yy += 8
                let hx = m.rawData ? m.rawData.toHex() : "-"
                ui.small(t, "raw 0x" + ui.fit(hx, 18), 4, yy + 1, 13)
                yy += 8
                ui.small(t, m.hz + " readings/s   total " + m.n, 4, yy + 1, 13)
                yy += 10
            } else if (e && e.isOutput) {
                if (!this.regText) {
                    this.regText = cat.regs(e.i).split(";")
                    const cm = cat.cmds(e.i)
                    this.cmdText = cm ? "Commands: " + ui.fit(cm.split(";").join(", "), 15) : ""
                }
                const regs = this.regText
                ui.small(t, "Registers you can set:", 4, yy, 5)
                yy += 8
                for (let i = 0; i < regs.length && yy < ui.bottom() - 30; i++) { ui.small(t, regs[i], 6, yy, 1); yy += 7 }
                if (this.cmdText) { ui.small(t, this.cmdText, 4, yy, 5); yy += 9 }
            }
            ui.small(t, "events: " + m.evN, 4, yy, 5)
            yy += 8
            for (let i = 0; i < m.evLog.length && yy < ui.bottom() - 6; i++) { ui.small(t, m.evLog[i], 8, yy, 1); yy += 7 }
        }
        drawInfo(t: Image, y: number) {
            const m = this.m, e = m.e
            if (!this.info) this.info = ui.wrap(e ? e.desc : "This module type is not in the lab's catalogue.", 25)
            const lines = this.info
            const max = Math.idiv(ui.bottom() - y - 34, 9)
            for (let i = 0; i < lines.length && i < max; i++) ui.print(t, lines[i], 3, y + 2 + i * 9, 1)
            let yy = y + 4 + Math.min(lines.length, max) * 9
            ui.small(t, "service 0x" + ui.hex(m.cls, 8) + " #" + m.srv, 3, yy, 13)
            yy += 8
            ui.small(t, "device " + m.dev.deviceId, 3, yy, 13)
            yy += 8
            if (m.virt) ui.small(t, "practice module (virtual)", 3, yy, 12)
            else {
                const fw = m.dev.firmwareVersion
                ui.small(t, "firmware " + (fw || "?"), 3, yy, 13)
            }
        }
    }
}
