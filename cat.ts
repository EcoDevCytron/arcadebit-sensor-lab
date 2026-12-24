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
        get canRead() { return !!this.fmt && numeric(this.fmt) }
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
    export function groupName(g: number): string { return GROUPS.split("|")[g] }
    export function eventName(i: number, code: number): string {
        const s = evs(i)
        if (s) for (const p of s.split(",")) {
            const k = p.indexOf(":")
            if (parseInt(p.substr(0, k)) == code) return p.substr(k + 1)
        }
        if (code == 3) return "Change"
        return "Event " + code
    }

    // ---------- pack formats ----------
    // supports u8..u64, i8..i32, f32, f64, fixed point uA.B / iA.B,
    // and "r: <one type>" (repeated until the end of the data)
    export function numeric(fmt: string): boolean {
        if (!fmt) return false
        let f = fmt
        if (f.indexOf("r: ") == 0) f = f.substr(3)
        for (const tok of f.split(" ")) if (tokBits(tok) <= 0) return false
        return true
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
    export function unpack(buf: Buffer, fmt: string): number[] {
        const out: number[] = []
        if (!buf || !numeric(fmt)) return out
        let toks: string[]
        let rep = false
        if (fmt.indexOf("r: ") == 0) { toks = fmt.substr(3).split(" "); rep = true }
        else toks = fmt.split(" ")
        let off = 0
        do {
            for (const tok of toks) {
                const bytes = tokBits(tok) >> 3
                if (off + bytes > buf.length) return out
                let v: number
                if (bytes == 8 && tok.charAt(0) != "f")
                    v = buf.getNumber(NumberFormat.UInt32LE, off) + buf.getNumber(NumberFormat.UInt32LE, off + 4) * 4294967296
                else v = buf.getNumber(nf(tok), off)
                out.push(v / scale(tok))
                off += bytes
            }
        } while (rep && off < buf.length)
        return out
    }
    export function pack(fmt: string, vals: number[]): Buffer {
        let toks: string[]
        if (fmt.indexOf("r: ") == 0) {
            const one = fmt.substr(3).split(" ")
            toks = []
            for (let i = 0; i < vals.length; i += one.length) for (const t of one) toks.push(t)
        } else toks = fmt.split(" ")
        let n = 0
        for (const tok of toks) n += tokBits(tok) >> 3
        const b = Buffer.create(n)
        let off = 0
        for (let i = 0; i < toks.length; i++) {
            const tok = toks[i]
            const bytes = tokBits(tok) >> 3
            let v = (vals[i] || 0) * scale(tok)
            if (tok.charAt(0) != "f") {
                v = Math.round(v)
                const bits = tokBits(tok)
                if (tok.charAt(0) == "u") v = ui.clamp(v, 0, bits >= 32 ? 4294967295 : (1 << bits) - 1)
                else if (bits < 32) v = ui.clamp(v, -(1 << (bits - 1)), (1 << (bits - 1)) - 1)
            }
            if (bytes == 8 && tok.charAt(0) != "f") {
                b.setNumber(NumberFormat.UInt32LE, off, v % 4294967296)
                b.setNumber(NumberFormat.UInt32LE, off + 4, Math.floor(v / 4294967296))
            } else b.setNumber(nf(tok), off, v)
            off += bytes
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
