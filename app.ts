// ============================================================
//  SENSOR:LAB - screen stack, buttons, pop-up menu, toasts
// ============================================================

namespace app {
    export const K_A = 1
    export const K_B = 2
    export const K_MENU = 3
    export const K_UP = 4
    export const K_DOWN = 5
    export const K_LEFT = 6
    export const K_RIGHT = 7

    export class Scr {
        constructor() { }
        // set true when the screen below should be drawn first (pop-ups)
        overlay = false
        key(k: number) { }
        draw(t: Image) { }
        tick() { }
        enter() { }      // called when the screen becomes the top again
    }

    const stack: Scr[] = []
    let toastText = ""
    let toastT = 0

    export function top(): Scr { return stack.length ? stack[stack.length - 1] : null }
    export function push(s: Scr) { stack.push(s); s.enter() }
    export function pop() {
        if (stack.length > 1) stack.pop()
        const t = top()
        if (t) t.enter()
    }
    export function replace(s: Scr) { if (stack.length) stack.pop(); push(s) }
    export function home() { while (stack.length > 1) stack.pop(); top().enter() }
    export function toast(s: string) { toastText = s; toastT = control.millis() }

    function press(k: number) {
        const s = top()
        if (s) s.key(k)
    }

    function drawAll(t: Image) {
        let i = stack.length - 1
        while (i > 0 && stack[i].overlay) i--
        for (; i < stack.length; i++) stack[i].draw(t)
        if (toastText && control.millis() - toastT < 1800) {
            const w = toastText.length * 6 + 10
            const x = (ui.W - w) >> 1, y = ui.H - 30
            ui.panel(t, x, y, w, 14, 9, 5)
            ui.print(t, toastText, x + 5, y + 3, 1)
        }
    }

    // The lab does not use the Arcade game engine (sprites, physics...):
    // it polls the buttons, draws straight to the screen and runs its
    // own frame loop. That keeps the program small enough for flash.
    const frameFns: (() => void)[] = []
    export function onFrame(f: () => void) { frameFns.push(f) }

    const REPEAT_DELAY = 350
    const REPEAT_EVERY = 90
    // 20 frames a second, and every frame gives at least 15 ms back to the
    // other fibers (Jacdac packet handling, sound, the display link). At 30
    // frames a second with only 5 ms to spare, a slow frame left Jacdac too
    // little time: packets queued up and modules dropped off the bus.
    export const FRAME_MS = 50
    const MIN_YIELD = 15
    export function start(first: Scr) {
        ui.H = screen.height
        push(first)
        const downAt = [0, 0, 0, 0, 0, 0, 0]
        const lastRep = [0, 0, 0, 0, 0, 0, 0]
        control.runInParallel(() => {
            while (true) {
                const now = control.millis()
                keys.poll()
                for (let i = 0; i < 7; i++) {
                    if (keys.down(i)) {
                        if (!downAt[i]) { downAt[i] = now; lastRep[i] = now; press(i + 1) }
                        else if (i >= 3 && now - downAt[i] >= REPEAT_DELAY && now - lastRep[i] >= REPEAT_EVERY) { lastRep[i] = now; press(i + 1) }
                    } else downAt[i] = 0
                }
                for (const f of frameFns) f()
                const s = top()
                if (s) s.tick()
                drawAll(screen)
                control.__screen.update()
                pause(Math.max(MIN_YIELD, FRAME_MS - (control.millis() - now)))
            }
        })
    }

    // ---------------- pop-up menu ----------------
    export class Menu extends Scr {
        list: ui.List
        constructor(public title: string, public items: string[], public pick: (i: number) => void) {
            super()
            this.overlay = true
            this.list = new ui.List(Math.min(items.length, 8))
        }
        key(k: number) {
            if (k == K_UP || k == K_DOWN) { this.list.move(k == K_UP ? -1 : 1, this.items.length); sfx.move() }
            else if (k == K_B || k == K_MENU) { pop(); sfx.back() }
            else if (k == K_A) {
                const i = this.list.sel
                pop()
                sfx.select()
                this.pick(i)
            }
        }
        draw(t: Image) {
            let wch = this.title.length
            for (const s of this.items) wch = Math.max(wch, s.length)
            const w = Math.min(150, wch * 6 + 16)
            const rows = this.list.rows
            const h = rows * 11 + 18
            const x = (ui.W - w) >> 1, y = Math.max(13, (ui.H - h) >> 1)
            t.fillRect(x + 3, y + 3, w, h, 15)
            ui.panel(t, x, y, w, h, 14, 8)
            t.fillRect(x + 1, y + 1, w - 2, 11, 9)
            ui.print(t, ui.fit(this.title, 23), x + 4, y + 3, 5)
            for (let r = 0; r < rows; r++) {
                const i = this.list.top + r
                if (i >= this.items.length) break
                const yy = y + 15 + r * 11
                if (i == this.list.sel) t.fillRect(x + 2, yy - 1, w - 4, 10, 8)
                ui.print(t, ui.fit(this.items[i], 23), x + 6, yy, i == this.list.sel ? 15 : 1)
            }
            this.list.scrollbar(t, x + w - 4, y + 14, h - 16, this.items.length)
        }
    }
    export function menu(title: string, items: string[], pick: (i: number) => void) {
        push(new Menu(title, items, pick))
    }

    // ---------------- message box ----------------
    export class Msg extends Scr {
        lines: string[]
        constructor(public title: string, text: string, public done: () => void) {
            super()
            this.overlay = true
            this.lines = ui.wrap(text, 22)
        }
        key(k: number) {
            if (k == K_A || k == K_B || k == K_MENU) { pop(); sfx.select(); if (this.done) this.done() }
        }
        draw(t: Image) {
            const n = Math.min(this.lines.length, 7)
            const w = 144, h = n * 10 + 30
            const x = 8, y = Math.max(13, (ui.H - h) >> 1)
            t.fillRect(x + 3, y + 3, w, h, 15)
            ui.panel(t, x, y, w, h, 14, 5)
            t.fillRect(x + 1, y + 1, w - 2, 11, 9)
            ui.print(t, ui.fit(this.title, 23), x + 4, y + 3, 5)
            for (let i = 0; i < n; i++) ui.print(t, this.lines[i], x + 6, y + 15 + i * 10, 1)
            ui.small(t, "A: OK", x + w - 32, y + h - 8, 13)
        }
    }
    export function msg(title: string, text: string, done?: () => void) {
        push(new Msg(title, text, done))
    }
}

// ============================================================
//  lab: event counting and hooks for lessons (challenges)
// ============================================================
namespace lab {
    export let didHook: (m: jd.Mod, tag: string) => void = null
    export let eventHook: (m: jd.Mod, code: number) => void = null

    export function did(m: jd.Mod, tag: string) {
        if (didHook) didHook(m, tag)
    }
    export function onEvent(m: jd.Mod, code: number) {
        while (m.counts.length <= code) m.counts.push(0)
        m.counts[code]++
        if (eventHook) eventHook(m, code)
        sfx.event()
        leds.flash("..#...###.#####.###...#..", 150)
    }
    export function count(m: jd.Mod, code: number): number {
        return m && m.counts.length > code ? m.counts[code] : 0
    }
}
