// SIMULATOR ONLY: shows every output panel (demo mode, no module).
// RIGHT+MENU = next panel; other keys go to the panel.
namespace paneltour {
    export class Tour extends app.Scr {
        constructor() { super() }
        list: number[] = []
        k = 0
        enter() {
            for (let i = 0; i < cat.COUNT; i++) {
                const e = cat.get(i)
                if (e.isOutput && e.les >= 0) this.list.push(i)
            }
            console.log("panels: " + this.list.length)
        }
        key(kk: number) {
            if (kk == app.K_MENU) this.k++
            else panels.key(cat.get(this.list[this.k % this.list.length]), null, kk)
        }
        draw(t: Image) {
            const e = cat.get(this.list[this.k % this.list.length])
            t.fill(15)
            ui.header(t, ui.fit(e.name, 20), "" + this.k)
            panels.draw(t, e, null, 0, 12, ui.W, ui.bottom() - 12)
            ui.footer(t, panels.keys(e))
        }
    }
    control.runInParallel(() => { pause(2500); app.push(new Tour()) })
}
