// ============================================================
//  SENSOR:LAB - LIBRARY: every Jacdac service type
// ============================================================

namespace library {
    export class ListScr extends app.Scr {
        kinds: number[] = []    // 0 header, 1 entry
        refs: number[] = []
        list = new ui.List(8)
        constructor() {
            super()
            let g = -1
            for (let i = 0; i < cat.COUNT; i++) {
                const e = cat.get(i)
                if (e.group != g) { g = e.group; this.kinds.push(0); this.refs.push(g) }
                this.kinds.push(1); this.refs.push(i)
            }
            this.list.sel = 1
        }
        key(k: number) {
            const n = this.kinds.length
            if (k == app.K_UP || k == app.K_DOWN || k == app.K_LEFT || k == app.K_RIGHT) {
                const d = k == app.K_UP ? -1 : k == app.K_DOWN ? 1 : k == app.K_LEFT ? -this.list.rows : this.list.rows
                if (Math.abs(d) > 1) this.list.sel = ui.clamp(this.list.sel + d, 0, n - 1)
                else this.list.move(d, n)
                let guard = 0
                while (this.kinds[this.list.sel] == 0 && guard++ < n) this.list.move(d > 0 ? 1 : -1, n)
                this.list.keep(n)
                sfx.move()
            } else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A) { sfx.select(); app.push(new DetailScr(this.refs[this.list.sel])) }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "LIBRARY", cat.COUNT + " types")
            const y0 = ui.TOP + 2
            this.list.rows = Math.idiv(ui.bottom() - y0, 11)
            this.list.keep(this.kinds.length)
            for (let r = 0; r < this.list.rows; r++) {
                const i = this.list.top + r
                if (i >= this.kinds.length) break
                const y = y0 + r * 11
                if (this.kinds[i] == 0) {
                    const s = cat.groupName(this.refs[i]).toUpperCase()
                    t.fillRect(0, y + 4, ui.W - 3, 1, 14)
                    t.fillRect(4, y, s.length * 4 + 4, 9, 15)
                    ui.small(t, s, 6, y + 2, ui.groupColor(this.refs[i]))
                    continue
                }
                const e = cat.get(this.refs[i])
                const sel = i == this.list.sel
                if (sel) t.fillRect(0, y - 1, ui.W - 3, 11, 9)
                ui.print(t, ui.fit(e.name, 19), 6, y, sel ? 5 : 1)
                ui.small(t, e.isOutput ? "OUT" : e.isSensor ? "IN" : "SYS", ui.W - 22, y + 2, e.isOutput ? 4 : e.isSensor ? 10 : 13)
                if (jd.firstOf(e.i)) t.fillCircle(ui.W - 27, y + 4, 2, 10)
            }
            this.list.scrollbar(t, ui.W - 3, y0, ui.bottom() - y0, this.kinds.length)
            ui.footer(t, "A details  L/R page  B back")
        }
    }

    export class DetailScr extends app.Scr {
        lines: string[] = []
        cols: number[] = []
        top = 0
        constructor(public ci: number) {
            super()
            const e = cat.get(ci)
            this.add(e.isOutput ? "OUTPUT (actuator)" : e.isSensor ? "SENSOR (input)" : "SYSTEM / ADVANCED", 5)
            this.add(cat.groupName(e.group), ui.groupColor(e.group))
            this.add("id 0x" + ui.hex(e.id, 8) + "  " + e.key, 13)
            this.add("", 1)
            this.add(e.desc, 1)
            if (e.les >= 0) { this.add("", 1); this.add("Uses: " + les.text(e.les, 2), 1) }
            if (e.fmt) { this.add("", 1); this.add("READING 0x101: " + e.fmt + (e.unit ? "  shown in " + e.unit : ""), 10) }
            const ev = cat.evs(ci)
            if (ev) { this.add("", 1); this.add("EVENTS: " + ev.split(",").map(s => s.substr(s.indexOf(":") + 1) + " (" + s.substr(0, s.indexOf(":")) + ")").join(", "), 12) }
            const rg = cat.regs(ci)
            if (rg) { this.add("", 1); this.add("REGISTERS", 8); for (const r of rg.split(";")) this.add(r, 13) }
            const cm = cat.cmds(ci)
            if (cm) { this.add("", 1); this.add("COMMANDS", 4); for (const c of cm.split(";")) this.add(c, 13) }
        }
        add(s: string, c: number) {
            for (const l of ui.wrap(s, 25)) { this.lines.push(l); this.cols.push(c) }
        }
        key(k: number) {
            const rows = Math.idiv(ui.bottom() - 15, 9)
            if (k == app.K_UP || k == app.K_DOWN) this.top = ui.clamp(this.top + (k == app.K_UP ? -3 : 3), 0, Math.max(0, this.lines.length - rows))
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A || k == app.K_MENU) {
                const e = cat.get(this.ci)
                const items: string[] = []
                const acts: number[] = []
                if (e.les >= 0) { items.push("Open lesson"); acts.push(0) }
                if (practice.supported(this.ci)) { items.push(practice.isOn(this.ci) ? "Remove practice module" : "Add practice module"); acts.push(1) }
                const m = jd.firstOf(this.ci)
                if (m) { items.push("Open connected module"); acts.push(2) }
                if (!items.length) { app.toast("Reference only"); return }
                app.menu(ui.fit(e.name, 22), items, i => {
                    const a = acts[i]
                    if (a == 0) learn.openLesson(e.les)
                    else if (a == 1) {
                        if (practice.isOn(this.ci)) practice.remove(this.ci)
                        else if (practice.add(this.ci)) app.toast("Added - see EXPLORE")
                    } else app.push(new explore.ModScr(m))
                })
            }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, cat.get(this.ci).name, "")
            const rows = Math.idiv(ui.bottom() - 15, 9)
            for (let r = 0; r < rows; r++) {
                const i = this.top + r
                if (i >= this.lines.length) break
                ui.print(t, this.lines[i], 3, 14 + r * 9, this.cols[i])
            }
            const lr = new ui.List(rows)
            lr.top = this.top
            lr.scrollbar(t, ui.W - 3, 13, ui.bottom() - 14, this.lines.length)
            ui.footer(t, "U/D read  A actions  B back")
        }
    }
}
