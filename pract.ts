// ============================================================
//  SENSOR:LAB - PRACTICE: switch virtual modules on and off
// ============================================================

namespace pract {
    export class PickScr extends app.Scr {
        items: number[] = []
        list = new ui.List(7)
        constructor() {
            super()
            for (let i = 0; i < cat.COUNT; i++) if (practice.supported(i)) this.items.push(i)
        }
        key(k: number) {
            const n = this.items.length
            if (k == app.K_UP || k == app.K_DOWN) { this.list.move(k == app.K_UP ? -1 : 1, n); sfx.move() }
            else if (k == app.K_LEFT || k == app.K_RIGHT) { this.list.move(k == app.K_LEFT ? -this.list.rows : this.list.rows, n); sfx.move() }
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A) {
                const ci = this.items[this.list.sel]
                if (practice.isOn(ci)) { practice.remove(ci); app.toast("Removed"); sfx.back() }
                else if (practice.add(ci)) { app.toast("Added - see EXPLORE"); sfx.select() }
                else { app.toast("Max " + practice.MAX + " practice modules"); sfx.denied() }
            } else if (k == app.K_MENU) {
                app.menu("PRACTICE", ["Remove all", "Open EXPLORE"], i => {
                    if (i == 0) for (const v of practice.active()) practice.remove(v.e.i)
                    else app.push(new explore.ListScr())
                })
            }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "PRACTICE MODULES", practice.active().length + "/" + practice.MAX)
            const y0 = ui.TOP + 2
            this.list.rows = Math.idiv(ui.bottom() - y0 - 20, 11)
            this.list.keep(this.items.length)
            let lastGroup = -1
            for (let r = 0; r < this.list.rows; r++) {
                const i = this.list.top + r
                if (i >= this.items.length) break
                const e = cat.get(this.items[i])
                const y = y0 + r * 11
                const sel = i == this.list.sel
                if (sel) t.fillRect(0, y - 1, ui.W - 3, 11, 9)
                t.fillRect(2, y + 1, 4, 7, ui.groupColor(e.group))
                ui.print(t, ui.fit(e.name, 18), 9, y, sel ? 5 : 1)
                if (practice.isOn(e.i)) ui.tag(t, ui.W - 26, y - 1, "ON", 10)
                lastGroup = e.group
            }
            this.list.scrollbar(t, ui.W - 3, y0, ui.bottom() - y0 - 20, this.items.length)
            const e = cat.get(this.items[this.list.sel])
            ui.small(t, cat.groupName(e.group) + (e.isOutput ? " - output" : " - sensor"), 3, ui.bottom() - 16, ui.groupColor(e.group))
            ui.small(t, "Runs inside the ARCADE:BIT", 3, ui.bottom() - 8, 13)
            ui.footer(t, "A on/off  L/R page  B back")
        }
    }
}
