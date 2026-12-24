// ============================================================
//  SENSOR:LAB for the Cytron ARCADE:BIT
//  A classroom Jacdac data logger and visualiser.
//  Files: catdata.ts (generated catalog + lessons), cat.ts, jd.ts
//  (Jacdac access), practice.ts (virtual modules), scenes.ts,
//  panels.ts, graph.ts, app.ts, explore.ts, logger.ts, learn.ts,
//  library.ts, pract.ts, help.ts, home.ts, save.ts, sfx.ts, leds.ts
// ============================================================

// micro:bit V2 USB serial pins, for CSV export
namespace config {
    export const PIN_TX = DAL.P0_6
    export const PIN_RX = DAL.P1_8
}

namespace main {
    export let started = false
    export function start() {
        if (started) return
        started = true
        leds.init()
        save.load()
        jd.init()
        practice.init()
        logger.init()
        app.onFrame(() => leds.update())
        leds.show(leds.SMILE)
        app.start(new home.HomeScr())
    }
}

main.start()
