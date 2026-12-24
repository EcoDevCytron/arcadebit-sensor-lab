// SIMULATOR ONLY: shows every sensor scene at a low and a high reading,
// RIGHT for the next one, for screenshot review (tests/steps_scenes.json).
namespace scenetour {
    export class Tour extends app.Scr {
        constructor() { super() }
        list: number[] = []
        t0 = 0
        k = 0
        key(kk: number) { if (kk == app.K_RIGHT) this.k++ }
        enter() {
            for (let i = 0; i < cat.COUNT; i++) {
                const e = cat.get(i)
                if (e.isSensor && e.scene && e.les >= 0) this.list.push(i)
            }
            this.t0 = control.millis()
            console.log("scenes: " + this.list.length)
        }
        draw(t: Image) {
            const k = this.k
            const idx = Math.idiv(k, 2) % this.list.length
            const lv = k % 2 ? 0.85 : 0.15
            const e = cat.get(this.list[idx])
            const vals: number[] = []
            for (let j = 0; j < Math.max(1, e.width); j++) {
                const l = (lv + j * 0.3) % 1
                vals.push(e.lo + (e.hi - e.lo) * l)
            }
            t.fill(15)
            ui.header(t, ui.fit(e.name, 18), Math.round(lv * 100) + "%")
            scenes.draw(t, e, vals, null, 0, 12, ui.W, ui.bottom() - 12)
        }
    }
    control.runInParallel(() => { pause(2500); app.push(new Tour()) })
}
