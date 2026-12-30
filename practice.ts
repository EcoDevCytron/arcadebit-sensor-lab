// ============================================================
//  SENSOR:LAB - practice modules
//  Virtual Jacdac modules hosted by the ARCADE:BIT itself. They
//  are real Jacdac services on the bus (the console's own
//  device), so the rest of the lab treats them exactly like
//  plugged-in modules. A "knob" (UP/DOWN) or an automatic wave
//  sets the reading; MENU can send any of the module's events.
// ============================================================

namespace practice {
    export const MAX = 8
    export let sent = 0        // readings the practice modules have sent (tests/hook_perf.ts)

    // a sensor whose reading comes from a function
    class VSensor extends jacdac.SensorServer {
        constructor(public v: Virt) {
            super(v.e.id)
        }
        protected serializeState(): Buffer {
            sent++
            return cat.pack(this.v.e.fmt, this.v.raw)
        }
        fire(code: number) { this.sendEvent(code) }
    }
    // the same server, seen from outside (setStreaming is public on SensorServer)
    function asSensor(v: Virt): VSensor { return v.srv instanceof VSensor ? v.srv as VSensor : null }
    // an output that remembers registers that were set
    class VOutput extends jacdac.Server {
        regs: Buffer[] = []
        codes: number[] = []
        constructor(public v: Virt) {
            super(v.e.id)
        }
        handlePacket(pkt: jacdac.JDPacket) {
            const reg = pkt.serviceCommand & 0xfff
            if (pkt.isRegSet) {
                this.put(reg, pkt.data)
                pkt.markHandled()
            } else if (pkt.isRegGet) {
                const b = this.find(reg)
                if (b) this.sendReport(jacdac.JDPacket.from(pkt.serviceCommand, b))
                pkt.markHandled()
            } else {
                this.v.lastCmd = pkt.serviceCommand
                pkt.markHandled()
            }
        }
        put(reg: number, b: Buffer) {
            const i = this.codes.indexOf(reg)
            if (i >= 0) this.regs[i] = b
            else { this.codes.push(reg); this.regs.push(b) }
        }
        find(reg: number): Buffer {
            const i = this.codes.indexOf(reg)
            return i >= 0 ? this.regs[i] : null
        }
    }

    export class Virt {
        e: cat.Entry
        srv: jacdac.Server
        knob = 0.5
        auto = false
        raw: number[] = []
        lastCmd = 0
        private lastHigh = false
        constructor(ci: number) {
            this.e = cat.get(ci)
            if (this.e.isOutput) {
                const o = new VOutput(this)
                // constants a real module would report
                if (this.e.key == "led") o.put(0x182, cat.pack("u16", [12]))
                this.srv = o
            } else {
                this.srv = new VSensor(this)
                if (this.e.key == "button" || this.e.key == "motion") this.knob = 0
            }
            this.compute(0)
        }
        get running() { return this.srv.running }
        stop() { this.srv.stop() }
        start() {
            // Server.start() registers a new service index each time it is
            // called, so restarting a stopped server only sets the flag again
            if (this.srv.serviceIndex === undefined || this.srv.serviceIndex === null) this.srv.start()
            else this.srv.running = true
        }
        // jd asks a practice sensor to stream like a real module would be
        // asked over the bus (no packets needed: it is our own server)
        stream(iv: number, samples: number) {
            const s = asSensor(this)
            if (!s || !this.running) return
            if (samples) s.streamingInterval = iv
            s.setStreaming(samples)
        }
        sendEvent(code: number) {
            if (this.srv instanceof VSensor) (this.srv as VSensor).fire(code)
        }
        nudge(d: number) {
            this.auto = false
            this.knob = ui.clamp(this.knob + d, 0, 1)
        }
        // knob 0..1 -> raw reading values (before the display multiplier).
        // Runs 10 times a second; fills this.raw in place (no garbage).
        compute(ms: number) {
            const e = this.e
            if (this.auto) {
                const p = (ms % 8000) / 8000
                this.knob = 0.5 + 0.45 * Math.sin(p * 2 * Math.PI) + (Math.random() - 0.5) * 0.04
                this.knob = ui.clamp(this.knob, 0, 1)
            }
            const k = this.knob
            const mul = e.mul || 1
            const lin = (e.lo + k * (e.hi - e.lo)) / mul
            const key = e.key
            const r = this.raw
            if (key == "accelerometer") {
                const a = (k - 0.5) * Math.PI
                setRaw(r, 3, Math.sin(a), Math.sin(ms / 900) * 0.05, -Math.cos(a))
            } else if (key == "color") {
                const h = k * 6
                setRaw(r, 3, ui.clamp(Math.abs(h - 3) - 1, 0, 1), ui.clamp(2 - Math.abs(h - 2), 0, 1), ui.clamp(2 - Math.abs(h - 4), 0, 1))
            } else if (key == "rotary-encoder") {
                setRaw(r, 1, Math.round(lin), 0, 0)
            } else if (e.kind == cat.K_MULTI) {
                setRaw(r, Math.min(3, e.width), lin, lin, lin)
            } else if (e.lo == e.hi) {
                setRaw(r, 1, k * 100, 0, 0)
            } else {
                setRaw(r, 1, lin, 0, 0)
            }
            // digital modules send events when they switch
            const high = k >= 0.5
            if (high != this.lastHigh) {
                this.lastHigh = high
                if (key == "button" || key == "magnetic-field-level")
                    this.sendEvent(high ? 1 : 2)
                else if (key == "motion" && high) this.sendEvent(1)
                else if (key == "sound-level") this.sendEvent(high ? 1 : 2)
            }
        }
    }

    function setRaw(r: number[], n: number, a: number, b: number, c: number) {
        cat.cut(r, n)
        while (r.length < n) r.push(0)
        r[0] = a
        if (n > 1) r[1] = b
        if (n > 2) r[2] = c
    }

    export const list: Virt[] = []     // every practice module ever made (reused)

    export function supported(ci: number): boolean {
        const e = cat.get(ci)
        if (!e) return false
        if (e.isOutput) return true
        return e.isSensor && e.les >= 0
    }
    export function active(): Virt[] { return list.filter(v => v.running) }
    export function count(): number {
        let n = 0
        for (const v of list) if (v.running) n++
        return n
    }
    export function isOn(ci: number): Virt {
        for (const v of list) if (v.e.i == ci && v.running) return v
        return null
    }
    export function add(ci: number): Virt {
        let v = isOn(ci)
        if (v) return v
        if (active().length >= MAX) return null
        for (const w of list) if (w.e.i == ci && !w.running) { v = w; break }
        if (!v) { v = new Virt(ci); list.push(v) }
        v.start()
        jacdac.bus.queueAnnounce()
        return v
    }
    export function remove(ci: number) {
        const v = isOn(ci)
        if (v) { v.stop(); jacdac.bus.queueAnnounce() }
    }
    export function forMod(m: jd.Mod): Virt {
        if (!m || !m.virt) return null
        for (const v of list) if (v.running && v.srv.serviceIndex == m.srv) return v
        return null
    }

    export function init() {
        // 10 times a second is as often as a practice module can be read (jd.FAST)
        let last = 0
        app.onFrame(() => {
            const ms = control.millis()
            if (ms - last < 100) return
            last = ms
            for (const v of list) if (v.running && !v.e.isOutput) v.compute(ms)
        })
    }
}
