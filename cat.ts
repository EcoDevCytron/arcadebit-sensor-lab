// ============================================================
//  SENSOR:LAB - catalog access (data in catdata.ts) and the
//  number reader/packer for Jacdac pack formats
// ============================================================

namespace cat {
    export const K_SENSOR = "S"
    export const K_MULTI = "M"
    export const K_OUTPUT = "O"
    export const K_SYSTEM = "Y"


    // ---------- text blob (byte pair encoding, see tools/gen.js) ----------
    function expLen(c: number): number {
        return PAIRS[c * 2] ? expLen(PAIRS[c * 2]) + expLen(PAIRS[c * 2 + 1]) : 1
    }
    function expand(c: number, out: Buffer, at: number): number {
        const a = PAIRS[c * 2]
        if (!a) { out[at] = c; return at + 1 }
        return expand(PAIRS[c * 2 + 1], out, expand(a, out, at))
    }
    export function str(id: number): string {
        const s = OFFS.getNumber(NumberFormat.UInt16LE, id * 2)
        const e = OFFS.getNumber(NumberFormat.UInt16LE, id * 2 + 2)
        let n = 0
        for (let k = s; k < e; k++) n += expLen(TEXT[k])
        const out = Buffer.create(n)
        let at = 0
        for (let k = s; k < e; k++) at = expand(TEXT[k], out, at)
        return out.toString()
    }
    export function raw(i: number) { return str(i * 5) }
    export function desc(i: number) { return str(i * 5 + 1) }
    export function evs(i: number) { return str(i * 5 + 2) }
    export function regs(i: number) { return str(i * 5 + 3) }
    export function cmds(i: number) { return str(i * 5 + 4) }

    export class Entry {
        constructor() { }
        i: number
        id: number
        key: string
        name: string
        kind: string
        group: number
        fmt: string
        unit: string
        mul: number
        dec: number
        lo: number
        hi: number
        scene: string
        les: number
        fields: string[]
        get isSensor() { return this.kind == "S" || this.kind == "M" }
        get isOutput() { return this.kind == "O" }
        get canRead() { return !!this.fmt && this.pf.ok }
        private _pf: Fmt = null
        // the reading format, parsed once
        get pf(): Fmt { if (!this._pf) this._pf = fmtOf(this.fmt); return this._pf }
        field(f: number): string {
            if (this.fields.length > f) return this.fields[f]
            return f == 0 ? "value" : "v" + (f + 1)
        }
        // number of values a reading holds (repeated formats: from data)
        get width(): number {
            if (this.fields.length) return this.fields.length
            if (this.fmt.indexOf("r:") == 0) return 1
            return this.fmt ? this.fmt.split(" ").length : 0
        }
        show(v: number, f: number): string {
            return ui.num(v, this.dec)
        }
        get desc(): string { return this.les >= 0 ? les.text(this.les, 0) : cat.desc(this.i) }
    }

    const cache: Entry[] = []
    export function get(i: number): Entry {
        if (i < 0 || i >= COUNT) return null
        if (cache[i]) return cache[i]
        const p = raw(i).split("|")
        const e = new Entry()
        e.i = i
        e.id = parseInt(p[0])
        e.key = p[1]
        e.name = p[2]
        e.kind = p[3]
        e.group = parseInt(p[4])
        e.fmt = p[5]
        e.unit = p[6]
        e.mul = parseFloat(p[7])
        e.dec = parseInt(p[8])
        e.lo = parseFloat(p[9])
        e.hi = parseFloat(p[10])
        e.scene = p[11]
        e.les = parseInt(p[12])
        e.fields = p[13] ? p[13].split(",") : []
        cache[i] = e
        return e
    }
    export function find(id: number): number {
        for (let i = 0; i < COUNT; i++)
            if (IDS.getNumber(NumberFormat.UInt32LE, i * 4) == (id >>> 0)) return i
        return -1
    }
    export function byKey(key: string): number {
        for (let i = 0; i < COUNT; i++) if (get(i).key == key) return i
        return -1
    }
    let groupNames: string[] = null
    export function groupName(g: number): string {
        if (!groupNames) groupNames = GROUPS.split("|")
        return groupNames[g]
    }
    // event names of entry i, decoded from the text blob once
    const evCodes: number[][] = []
    const evNames: string[][] = []
    export function eventName(i: number, code: number): string {
        if (i >= 0 && i < COUNT) {
            if (!evCodes[i]) {
                const cs: number[] = [], ns: string[] = []
                const s = evs(i)
                if (s) for (const p of s.split(",")) {
                    const k = p.indexOf(":")
                    cs.push(parseInt(p.substr(0, k)))
                    ns.push(p.substr(k + 1))
                }
                evCodes[i] = cs
                evNames[i] = ns
            }
            const j = evCodes[i].indexOf(code)
            if (j >= 0) return evNames[i][j]
        }
        if (code == 3) return "Change"
        return "Event " + code
    }

    // ---------- pack formats ----------
    // supports u8..u64, i8..i32, f32, f64, fixed point uA.B / iA.B,
    // and "r: <one type>" (repeated until the end of the data).
    // A format string is parsed once into a Fmt and kept: readings arrive
    // many times a second, and parsing the text each time made a lot of
    // garbage for the micro:bit (string splits on every Jacdac packet).
    export class Fmt {
        constructor() { }
        ok = false             // only numbers
        rep = false            // "r: ..." repeats until the data ends
        nf: NumberFormat[] = []
        bytes: number[] = []
        div: number[] = []     // 2^fraction bits
        wide: boolean[] = []   // 64-bit integer, read as two halves
        bits: number[] = []
        signed: boolean[] = []
        size = 0               // bytes in one round
    }
    const fmtKeys: string[] = []
    const fmtVals: Fmt[] = []
    export function fmtOf(fmt: string): Fmt {
        const i = fmtKeys.indexOf(fmt)
        if (i >= 0) return fmtVals[i]
        const f = new Fmt()
        if (fmt) {
            let s = fmt
            if (s.indexOf("r: ") == 0) { s = s.substr(3); f.rep = true }
            f.ok = true
            for (const tok of s.split(" ")) {
                const b = tokBits(tok)
                if (b <= 0) { f.ok = false; break }
                const c = tok.charAt(0)
                f.nf.push(nf(tok))
                f.bytes.push(b >> 3)
                f.div.push(scale(tok))
                f.wide.push(b >> 3 == 8 && c != "f")
                f.bits.push(b)
                f.signed.push(c == "i")
                f.size += b >> 3
            }
        }
        fmtKeys.push(fmt)
        fmtVals.push(f)
        return f
    }
    export function numeric(fmt: string): boolean {
        return !!fmt && fmtOf(fmt).ok
    }
    function tokBits(tok: string): number {
        const c = tok.charAt(0)
        if (c != "u" && c != "i" && c != "f") return 0
        const d = tok.indexOf(".")
        if (d < 0) return parseInt(tok.substr(1))
        return parseInt(tok.substr(1, d - 1)) + parseInt(tok.substr(d + 1))
    }
    function tokFrac(tok: string): number {
        const d = tok.indexOf(".")
        return d < 0 ? 0 : parseInt(tok.substr(d + 1))
    }
    function nf(tok: string): NumberFormat {
        const c = tok.charAt(0), b = tokBits(tok)
        if (c == "f") return b == 64 ? NumberFormat.Float64LE : NumberFormat.Float32LE
        if (c == "i") return b == 8 ? NumberFormat.Int8LE : b == 16 ? NumberFormat.Int16LE : NumberFormat.Int32LE
        return b == 8 ? NumberFormat.UInt8LE : b == 16 ? NumberFormat.UInt16LE : NumberFormat.UInt32LE
    }
    function scale(tok: string): number {
        let s = 1
        for (let k = tokFrac(tok); k > 0; k--) s *= 2
        return s
    }
    // reads the values of buf into out (reused: no new array), each times mul;
    // returns how many values there were
    export function unpackInto(buf: Buffer, f: Fmt, out: number[], mul: number): number {
        let n = 0
        if (!buf || !f.ok) { cut(out, 0); return 0 }
        let off = 0
        const nt = f.nf.length
        do {
            for (let t = 0; t < nt; t++) {
                const bytes = f.bytes[t]
                if (off + bytes > buf.length) { cut(out, n); return n }
                let v: number
                if (f.wide[t]) v = buf.getNumber(NumberFormat.UInt32LE, off) + buf.getNumber(NumberFormat.UInt32LE, off + 4) * 4294967296
                else v = buf.getNumber(f.nf[t], off)
                v = v / f.div[t] * mul
                if (n < out.length) out[n] = v
                else out.push(v)
                n++
                off += bytes
            }
        } while (f.rep && off < buf.length)
        cut(out, n)
        return n
    }
    // shortens an array to n items (the simulator has no length setter)
    export function cut(a: number[], n: number) {
        while (a.length > n) a.pop()
    }
    export function unpack(buf: Buffer, fmt: string): number[] {
        const out: number[] = []
        unpackInto(buf, fmtOf(fmt), out, 1)
        return out
    }
    export function pack(fmt: string, vals: number[]): Buffer {
        const f = fmtOf(fmt)
        const nt = f.nf.length
        if (!f.ok || !nt) return Buffer.create(0)
        const rounds = f.rep ? Math.ceil(vals.length / nt) : 1
        const b = Buffer.create(f.size * rounds)
        let off = 0
        for (let i = 0; i < nt * rounds; i++) {
            const t = i % nt
            const bits = f.bits[t]
            let v = (vals[i] || 0) * f.div[t]
            if (f.nf[t] != NumberFormat.Float32LE && f.nf[t] != NumberFormat.Float64LE) {
                v = Math.round(v)
                if (!f.signed[t]) v = ui.clamp(v, 0, bits >= 32 ? 4294967295 : (1 << bits) - 1)
                else if (bits < 32) v = ui.clamp(v, -(1 << (bits - 1)), (1 << (bits - 1)) - 1)
            }
            if (f.wide[t]) {
                b.setNumber(NumberFormat.UInt32LE, off, v % 4294967296)
                b.setNumber(NumberFormat.UInt32LE, off + 4, Math.floor(v / 4294967296))
            } else b.setNumber(f.nf[t], off, v)
            off += f.bytes[t]
        }
        return b
    }
}

namespace les {
    // f: 0 what, 1 how, 2 uses, 3 fact, 4 tasks, 5 measure, 6 quiz, 7 key
    export function text(l: number, f: number): string { return cat.str(cat.L0 + l * 8 + f) }
    // f: 0 title, 1 pages, 2 quiz, 3 live
    export function basics(b: number, f: number): string { return cat.str(cat.B0 + b * 4 + f) }
}
