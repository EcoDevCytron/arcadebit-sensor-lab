// ============================================================
//  SENSOR:LAB - saved progress and options (settings flash)
//  sl_prog2: one byte per lesson (bits = finished steps). Version 1.1 has
//            fewer lessons in a new order, so it starts a new key (sl_prog
//            of version 1.0 is left alone)
//  sl_base: one byte per basics topic (1 = read, 2 = quiz passed)
//  sl_opt : bit 0 = sound off
// ============================================================

namespace save {
    let prog: Buffer = null
    let base: Buffer = null

    export function load() {
        if (settings.exists("sl_prog")) settings.remove("sl_prog")     // version 1.0 progress
        prog = settings.readBuffer("sl_prog2")
        if (!prog || prog.length != les.COUNT) {
            const old = prog
            prog = Buffer.create(les.COUNT)
            if (old) for (let i = 0; i < Math.min(old.length, prog.length); i++) prog[i] = old[i]
        }
        base = settings.readBuffer("sl_base")
        if (!base || base.length != les.BCOUNT) base = Buffer.create(les.BCOUNT)
        sfx.on = !(settings.readNumber("sl_opt") & 1)
    }
    export function steps(l: number): number { return l >= 0 && l < prog.length ? prog[l] : 0 }
    export function stepDone(l: number, step: number): boolean { return (steps(l) & (1 << step)) != 0 }
    export function finish(l: number, step: number) {
        if (stepDone(l, step)) return
        prog[l] |= 1 << step
        settings.writeBuffer("sl_prog2", prog)
    }
    export function stars(l: number): number {
        let n = 0
        for (let i = 0; i < 5; i++) if (steps(l) & (1 << i)) n++
        return n
    }
    export function basics(b: number): number { return base[b] }
    export function setBasics(b: number, v: number) {
        if ((base[b] | v) == base[b]) return
        base[b] |= v
        settings.writeBuffer("sl_base", base)
    }
    export function totalStars(): number {
        let n = 0
        for (let i = 0; i < les.COUNT; i++) n += stars(i)
        return n
    }
    export function setSound(onOff: boolean) {
        sfx.on = onOff
        settings.writeNumber("sl_opt", onOff ? 0 : 1)
    }
    export function resetProgress() {
        prog = Buffer.create(les.COUNT)
        base = Buffer.create(les.BCOUNT)
        settings.writeBuffer("sl_prog2", prog)
        settings.writeBuffer("sl_base", base)
    }
}
