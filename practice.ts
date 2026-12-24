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

    // a sensor whose reading comes from a function
    class VSensor extends jacdac.SensorServer {
        constructor(public v: Virt) {
            super(v.e.id)
        }
        protected serializeState(): Buffer {
            return cat.pack(this.v.e.fmt, this.v.raw)
        }
        fire(code: number) { this.sendEvent(code) }
    }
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
                if (this.e.key == "dot-matrix") { o.put(0x181, cat.pack("u16", [5])); o.put(0x182, cat.pack("u16", [5])) }
                if (this.e.key == "seven-segment-display") o.put(0x180, cat.pack("u8", [4]))
                if (this.e.key == "character-screen") { o.put(0x180, cat.pack("u8", [2])); o.put(0x181, cat.pack("u8", [16])) }
                this.srv = o
            } else {
                this.srv = new VSensor(this)
                if (this.e.key == "button" || this.e.key == "switch" || this.e.key == "motion" ||
                    this.e.key == "analog-button") this.knob = 0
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
        sendEvent(code: number) {
            if (this.srv instanceof VSensor) (this.srv as VSensor).fire(code)
        }
        nudge(d: number) {
            this.auto = false
            this.knob = ui.clamp(this.knob + d, 0, 1)
        }
        // knob 0..1 -> raw reading values (before the display multiplier)
        compute(ms: number) {
            const e = this.e
            if (this.auto) {
                const p = (ms % 8000) / 8000
                this.knob = 0.5 + 0.45 * Math.sin(p * 2 * Math.PI) + (Math.random() - 0.5) * 0.04
                this.knob = ui.clamp(this.knob, 0, 1)
            }
            const k = this.knob
            const k1 = (v: number) => v / (e.mul || 1)
            const lin = (f: number) => k1(e.lo + f * (e.hi - e.lo))
            const key = e.key
            if (key == "accelerometer") {
                const a = (k - 0.5) * Math.PI
                this.raw = [Math.sin(a), Math.sin(ms / 900) * 0.05, -Math.cos(a)]
            } else if (key == "gyroscope") {
                this.raw = [0, 0, (k - 0.5) * 2 * 400]
            } else if (key == "magnetometer") {
                const a = k * 2 * Math.PI
                this.raw = [Math.cos(a) * 40000, Math.sin(a) * 40000, -20000]
            } else if (key == "color") {
                const h = k * 6
                const r = ui.clamp(Math.abs(h - 3) - 1, 0, 1)
                const g = ui.clamp(2 - Math.abs(h - 2), 0, 1)
                const b = ui.clamp(2 - Math.abs(h - 4), 0, 1)
                this.raw = [r, g, b]
            } else if (key == "gamepad") {
                this.raw = [k > 0.9 ? 16 : 0, (k - 0.5) * 2, 0]
            } else if (key == "planar-position") {
                this.raw = [(k - 0.5) * 400, Math.sin(ms / 1500) * 50]
            } else if (key == "real-time-clock") {
                const s = Math.idiv(ms, 1000)
                this.raw = [2026, 12, 22, 2, 9 + Math.idiv(s, 3600) % 24, Math.idiv(s, 60) % 60, s % 60]
            } else if (key == "matrix-keypad") {
                const kk = Math.floor(k * 17) - 1
                this.raw = kk >= 0 ? [kk] : []
            } else if (key == "multitouch") {
                const pads = [0, 0, 0, 0]
                const p = Math.floor(k * 5) - 1
                if (p >= 0 && p < 4) pads[p] = 800
                this.raw = pads
            } else if (key == "rotary-encoder") {
                this.raw = [Math.round(lin(k))]
            } else if (e.kind == cat.K_MULTI) {
                this.raw = []
                for (let f = 0; f < e.width; f++) this.raw.push(lin(k))
            } else if (e.lo == e.hi) {
                this.raw = [k * 100]
            } else {
                this.raw = [lin(k)]
            }
            // digital modules send events when they switch
            const high = k >= 0.5
            if (high != this.lastHigh) {
                this.lastHigh = high
                if (key == "button" || key == "analog-button" || key == "switch" || key == "magnetic-field-level")
                    this.sendEvent(high ? 1 : 2)
                else if (key == "motion" && high) this.sendEvent(1)
                else if (key == "sound-level") this.sendEvent(high ? 1 : 2)
            }
        }
    }

    export const list: Virt[] = []     // every practice module ever made (reused)

    export function supported(ci: number): boolean {
        const e = cat.get(ci)
        if (!e) return false
        if (e.isOutput) return true
        return e.isSensor && e.les >= 0
    }
    export function active(): Virt[] { return list.filter(v => v.running) }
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
        app.onFrame(() => {
            const ms = control.millis()
            for (const v of list) if (v.running && !v.e.isOutput) v.compute(ms)
        })
    }
}
