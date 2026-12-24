// ============================================================
//  SENSOR:LAB - Jacdac access
//  Works with any module at the device/service level, so every
//  service type is supported without its client package:
//  * discovery: jacdac.bus.devices -> one Mod per service
//  * readings: listens to all "get register 0x101" reports and
//    keeps sensors streaming (StreamingSamples = 255)
//  * events: jacdac.EVENT on the bus
//  * outputs: set registers / send commands
// ============================================================

namespace jd {
    export const REG_READING = 0x101
    const REG_STREAM_SAMPLES = 0x3
    const CMD_GET = 0x1000
    const CMD_SET = 0x2000
    const CTRL_IDENTIFY = 0x81

    export class Mod {
        dev: jacdac.Device
        srv: number
        cls: number
        ci: number
        e: cat.Entry
        vals: number[] = []        // shown units (raw * mul)
        rawData: Buffer = null
        t = 0                      // millis of last reading
        n = 0                      // readings received
        lastAsk = 0
        lastStream = 0
        evCode = -1
        evT = 0
        evN = 0
        evLog: string[] = []
        st: number[] = []          // output panel state
        counts: number[] = []      // events seen, by event code
        hz = 0
        private hzCount = 0
        private hzT = 0
        alive = true

        constructor(dev: jacdac.Device, srv: number, cls: number) {
            this.dev = dev
            this.srv = srv
            this.cls = cls
            this.ci = cat.find(cls)
            this.e = cat.get(this.ci)
        }
        get name(): string { return this.e ? this.e.name : "Service 0x" + ui.hex(this.cls, 8) }
        get short(): string { return this.dev.shortId }
        get virt(): boolean { return this.dev == jacdac.bus.selfDevice }
        get fresh(): boolean { return this.t > 0 && control.millis() - this.t < 1500 }
        get readable(): boolean { return !!this.e && this.e.canRead }
        v(f: number): number { return this.vals.length > f ? this.vals[f] : NaN }
        update(data: Buffer) {
            this.rawData = data
            if (!this.e) return
            const r = cat.unpack(data, this.e.fmt)
            for (let i = 0; i < r.length; i++) r[i] = r[i] * this.e.mul
            this.vals = r
            this.t = control.millis()
            this.n++
            this.hzCount++
            if (this.t - this.hzT >= 2000) {
                this.hz = Math.idiv(this.hzCount * 1000, Math.max(1, this.t - this.hzT))
                this.hzCount = 0
                this.hzT = this.t
            }
        }
        event(code: number) {
            this.evCode = code
            this.evT = control.millis()
            this.evN++
            const name = this.e ? cat.eventName(this.ci, code) : "Event " + code
            this.evLog.insertAt(0, ui.secs(control.millis()) + " " + name)
            if (this.evLog.length > 5) this.evLog.pop()
            lab.onEvent(this, code)
        }
        // ---- talking to the module ----
        setReg(reg: number, fmt: string, vals: number[]) {
            this.sendBuf(CMD_SET | reg, cat.pack(fmt, vals))
        }
        setRegBuf(reg: number, data: Buffer) { this.sendBuf(CMD_SET | reg, data) }
        command(code: number, data: Buffer) { this.sendBuf(code, data) }
        ask(reg: number) {
            const pkt = jacdac.JDPacket.onlyHeader(CMD_GET | reg)
            pkt.serviceIndex = this.srv
            pkt._sendCmd(this.dev)
        }
        // cached register value (or null); asks again after `ms`
        query(reg: number, ms: number): Buffer {
            return this.dev.query(reg, ms, this.srv)
        }
        private sendBuf(cmd: number, data: Buffer) {
            const pkt = jacdac.JDPacket.from(cmd, data)
            pkt.serviceIndex = this.srv
            pkt._sendCmd(this.dev)
        }
        keepStreaming(now: number) {
            if (!this.readable) return
            if (now - this.lastStream > 4000 || (now - this.t > 1000 && now - this.lastAsk > 500)) {
                this.lastStream = now
                this.lastAsk = now
                this.setReg(REG_STREAM_SAMPLES, "u8", [255])
                this.ask(REG_READING)
            }
        }
    }

    export let mods: Mod[] = []
    export let version = 0          // changes whenever the module list changes
    export let deviceCount = 0

    export function identify(dev: jacdac.Device) {
        dev.sendCtrlCommand(CTRL_IDENTIFY)
    }

    export function lookup(devId: string, srv: number): Mod {
        for (const m of mods) if (m.srv == srv && m.dev.deviceId == devId) return m
        return null
    }
    export function firstOf(ci: number): Mod {
        let best: Mod = null
        for (const m of mods) if (m.ci == ci && (!best || (best.virt && !m.virt))) best = m
        return best
    }
    // modules that can be shown in EXPLORE (not the console's own system services)
    export function visible(): Mod[] {
        return mods.filter(m => !(m.e && m.e.kind == cat.K_SYSTEM && m.virt))
    }
    export function sensors(): Mod[] {
        return mods.filter(m => m.readable && !(m.e.kind == cat.K_SYSTEM && m.virt))
    }

    function scan() {
        const devs = jacdac.bus.devices
        let changed = false
        for (const m of mods) m.alive = false
        let count = 0
        for (const d of devs) {
            if (d != jacdac.bus.selfDevice) count++
            const n = d.serviceClassLength
            for (let i = 1; i < n; i++) {
                const cls = d.serviceClassAt(i)
                if (cls == 0xffffffff || cls == -1 || cls == undefined) continue
                let m = lookup(d.deviceId, i)
                if (m && m.cls != cls) { mods.removeElement(m); m = null }
                if (!m) {
                    m = new Mod(d, i, cls)
                    mods.push(m)
                    changed = true
                }
                m.dev = d
                m.alive = true
            }
        }
        for (let i = mods.length - 1; i >= 0; i--)
            if (!mods[i].alive) { mods.splice(i, 1); changed = true }
        deviceCount = count
        if (changed) {
            // real modules first, then practice ones; grouped by type
            mods.sort((a, b) => (a.virt ? 1 : 0) - (b.virt ? 1 : 0) || (a.e ? a.e.i : 999) - (b.e ? b.e.i : 999))
            version++
        }
        const now = control.millis()
        for (const m of mods) m.keepStreaming(now)
    }

    export function init() {
        jacdac.start({ noWait: true, disableLogger: true })
        jacdac.bus.on(jacdac.PACKET_PROCESS, (pkt: jacdac.JDPacket) => {
            if (pkt.serviceCommand != (CMD_GET | REG_READING) || !pkt.isReport) return
            const m = lookup(pkt.deviceIdentifier, pkt.serviceIndex)
            if (m) m.update(pkt.data)
        })
        jacdac.bus.on(jacdac.EVENT, (pkt: jacdac.JDPacket) => {
            const m = lookup(pkt.deviceIdentifier, pkt.serviceIndex)
            if (m) m.event(pkt.eventCode)
        })
        control.runInParallel(() => {
            while (true) {
                scan()
                pause(250)
            }
        })
    }
}
