// ============================================================
//  SENSOR:LAB - home screen
// ============================================================

namespace home {
    const NAMES = ["EXPLORE", "LEARN", "LOGGER", "PRACTICE", "LIBRARY", "HELP"]
    const COLS = [8, 10, 4, 12, 5, 13]

    function icon(t: Image, i: number, cx: number, cy: number, c: number) {
        if (i == 0) {            // magnifier
            t.drawCircle(cx - 2, cy - 2, 5, c); t.drawCircle(cx - 2, cy - 2, 4, c)
            t.drawLine(cx + 2, cy + 2, cx + 6, cy + 6, c); t.drawLine(cx + 3, cy + 2, cx + 7, cy + 6, c)
        } else if (i == 1) {     // book
            t.fillRect(cx - 8, cy - 5, 7, 11, c); t.fillRect(cx + 1, cy - 5, 7, 11, c)
            t.fillRect(cx - 1, cy - 5, 2, 11, 15)
            for (let k = 0; k < 3; k++) { t.fillRect(cx - 6, cy - 3 + k * 3, 4, 1, 15); t.fillRect(cx + 3, cy - 3 + k * 3, 4, 1, 15) }
        } else if (i == 2) {     // graph
            t.drawLine(cx - 8, cy + 6, cx + 8, cy + 6, c); t.drawLine(cx - 8, cy - 6, cx - 8, cy + 6, c)
            t.drawLine(cx - 7, cy + 3, cx - 3, cy - 1, c); t.drawLine(cx - 3, cy - 1, cx + 1, cy + 2, c); t.drawLine(cx + 1, cy + 2, cx + 7, cy - 5, c)
        } else if (i == 3) {     // module board
            t.fillRect(cx - 7, cy - 5, 14, 11, c)
            t.fillRect(cx - 3, cy - 2, 6, 5, 15)
            t.fillRect(cx - 10, cy - 1, 3, 3, 13); t.fillRect(cx + 7, cy - 1, 3, 3, 13)
        } else if (i == 4) {     // books on a shelf
            for (let k = 0; k < 4; k++) t.fillRect(cx - 8 + k * 4, cy - 5 + (k % 2) * 2, 3, 11 - (k % 2) * 2, k % 2 ? 4 : c)
            t.fillRect(cx - 9, cy + 6, 18, 1, 13)
        } else {                 // ?
            ui.print(t, "?", cx - 2, cy - 4, c)
            t.drawCircle(cx, cy, 7, c)
        }
    }

    export class HomeScr extends app.Scr {
        constructor() { super() }
        sel = 0
        key(k: number) {
            if (k == app.K_LEFT || k == app.K_RIGHT) { this.sel = (this.sel + (k == app.K_RIGHT ? 1 : 5)) % 6; sfx.move() }
            else if (k == app.K_UP || k == app.K_DOWN) { this.sel = (this.sel + 3) % 6; sfx.move() }
            else if (k == app.K_A) { sfx.select(); open(this.sel) }
            else if (k == app.K_MENU) help.menu()
        }
        draw(t: Image) {
            t.fill(15)
            t.drawTransparentImage(logo.CYTRON_EDU, 15, 0)
            // title
            ui.outlined(t, "SENSOR:LAB", 50, 38, 5, 9)
            ui.small(t, "jacdac data lab", 50, 47, 13)
            // live "signal" next to the title
            const ms = control.millis()
            for (let x = 0; x < 34; x++) t.setPixel(10 + x, 44 + Math.round(Math.sin(x / 4 + ms / 300) * 3), 10)
            for (let x = 0; x < 34; x++) t.setPixel(116 + x, 44 + Math.round(Math.sin(x / 3 - ms / 400) * 3), 4)
            // tiles a little lower on the ARCADE:BIT (128 high) than in the simulator (120 high)
            const tw = 50, th = ui.H >= 128 ? 22 : 21, gap = ui.H >= 128 ? 2 : 1, x0 = 3, y0 = 54
            for (let i = 0; i < 6; i++) {
                const x = x0 + (i % 3) * (tw + 2), y = y0 + Math.idiv(i, 3) * (th + gap)
                const sel = i == this.sel
                ui.panel(t, x, y, tw, th, sel ? 9 : 14, sel ? 5 : 14)
                icon(t, i, x + tw / 2, y + 7, sel ? 5 : COLS[i])
                ui.small(t, NAMES[i], x + Math.idiv(tw - NAMES[i].length * 6, 2), y + th - 7, sel ? 5 : 1)
            }
            const n = jd.deviceCount
            const pr = practice.active().length
            const status = (n ? n + " real" : "0 real") + (pr ? " " + pr + " practice" : "") + (logger.running ? " REC" : "")
            ui.copyright(t)
            ui.footer(t, status + "  " + save.totalStars() + " stars")
            if (logger.running && Math.idiv(ms, 500) % 2) t.fillCircle(ui.W - 4, ui.H - 6, 2, 2)
        }
    }

    export function open(i: number) {
        if (i == 0) app.push(new explore.ListScr())
        else if (i == 1) app.push(new learn.CourseScr())
        else if (i == 2) logger.open()
        else if (i == 3) app.push(new pract.PickScr())
        else if (i == 4) app.push(new library.ListScr())
        else help.menu()
    }
}
