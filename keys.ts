// ============================================================
//  keys.ts - reads the ARCADE:BIT buttons without the game engine.
//  The ARCADE:BIT has a "smart display" (config DISPLAY_TYPE 4242): the
//  screen's co-processor reports the buttons over the display link, and
//  the screen driver (screen---st7735/jddisplay.cpp) raises
//  PXT_INTERNAL_KEY_DOWN / _UP events with the button number as value:
//  1 LEFT, 2 UP, 3 RIGHT, 4 DOWN, 5 A, 6 B, 7 MENU. That is what the game
//  engine listens to as well. The button-multiplexer pins in config.ts are
//  NOT read here: one of them is the display's MISO line, so reading them
//  gives noise.
//  The simulator build swaps this file for tests/simkeys.ts.
// ============================================================
namespace keys {
    // app key order: A, B, MENU, UP, DOWN, LEFT, RIGHT
    const IDS = [5, 6, 7, 2, 4, 1, 3]
    const held = [false, false, false, false, false, false, false, false]
    // a tap shorter than one frame still counts once
    const tapped = [false, false, false, false, false, false, false, false]
    let ready = false
    export function poll() {
        if (ready) return
        ready = true
        for (let id = 1; id <= 7; id++) {
            const k = id
            control.internalOnEvent(DAL.PXT_INTERNAL_KEY_DOWN, k, () => { held[k] = true; tapped[k] = true }, 16)
            control.internalOnEvent(DAL.PXT_INTERNAL_KEY_UP, k, () => { held[k] = false }, 16)
        }
    }
    export function down(i: number): boolean {
        const id = IDS[i]
        if (tapped[id]) { tapped[id] = false; return true }
        return held[id]
    }
}
