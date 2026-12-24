// SIMULATOR ONLY: replaces keys.ts, using the game engine's controller.
// The sim's Menu button never shows in isPressed(), so its release
// event is latched and reported as one press.
namespace keys {
    let btns: controller.Button[]
    let menuHits = 0
    export function poll() {
        if (!btns) {
            btns = [controller.A, controller.B, controller.menu, controller.up, controller.down, controller.left, controller.right]
            control.internalOnEvent(INTERNAL_KEY_UP, 7, () => { menuHits = 2 }, 16)
        }
        if (menuHits > 0) menuHits--
    }
    export function down(i: number): boolean { return i == 2 ? menuHits == 1 : btns[i].isPressed() }
}
