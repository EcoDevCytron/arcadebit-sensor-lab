// cat.ts pack-format tests: the formats parsed once (cat.Fmt) read and write
// the same bytes as a plain reference reader, and unpackInto() reuses its
// array.  node tests/pack_test.js
// (runs cat.ts in Node with a small stand-in for the MakeCode Buffer)
const fs = require("fs"), path = require("path"), vm = require("vm")
const ROOT = path.join(__dirname, "..")
const ts = require(path.join(ROOT, "node_modules/pxt-core/built/web/typescript.js"))

let pass = 0, fail = 0
function check(ok, what) { if (ok) pass++; else { fail++; if (fail < 30) console.log("FAIL: " + what) } }

// ---------- stand-ins ----------
const NF = { Int8LE: 1, UInt8LE: 2, Int16LE: 3, UInt16LE: 4, Int32LE: 5, UInt32LE: 6, Float32LE: 7, Float64LE: 8 }
const RD = { 1: "readInt8", 2: "readUInt8", 3: "readInt16LE", 4: "readUInt16LE", 5: "readInt32LE", 6: "readUInt32LE", 7: "readFloatLE", 8: "readDoubleLE" }
const WR = { 1: "writeInt8", 2: "writeUInt8", 3: "writeInt16LE", 4: "writeUInt16LE", 5: "writeInt32LE", 6: "writeUInt32LE", 7: "writeFloatLE", 8: "writeDoubleLE" }
class PBuf {
    constructor(b) { this.b = b; this.length = b.length }
    getNumber(f, o) { return this.b[RD[f]](o) }
    setNumber(f, o, v) { this.b[WR[f]](v, o) }
}
const ctx = {
    Buffer: { create: n => new PBuf(Buffer.alloc(n)) },
    NumberFormat: NF,
    Math: Object.assign(Object.create(Math), { idiv: (a, b) => (a / b) | 0 }),
    isNaN, parseInt, parseFloat,
    ui: { clamp: (v, a, b) => v < a ? a : v > b ? b : v, num: v => "" + v },
}
vm.createContext(ctx)
vm.runInContext(ts.transpile(fs.readFileSync(path.join(ROOT, "cat.ts"), "utf8"), { target: ts.ScriptTarget.ES2017 }), ctx)
const cat = ctx.cat

// ---------- reference: read a format token by token from the text ----------
function refUnpack(b, fmt) {
    let rep = false, s = fmt
    if (s.startsWith("r: ")) { rep = true; s = s.slice(3) }
    const toks = s.split(" "), out = []
    let off = 0
    do {
        for (const t of toks) {
            const m = t.match(/^([uif])(\d+)(?:\.(\d+))?$/)
            const bits = +m[2] + (m[3] ? +m[3] : 0), frac = m[3] ? +m[3] : 0, n = bits >> 3
            if (off + n > b.length) return out
            let v
            if (m[1] == "f") v = n == 8 ? b.readDoubleLE(off) : b.readFloatLE(off)
            else if (n == 8) v = b.readUInt32LE(off) + b.readUInt32LE(off + 4) * 4294967296
            else v = m[1] == "i" ? b.readIntLE(off, n) : b.readUIntLE(off, n)
            out.push(v / Math.pow(2, frac))
            off += n
        }
    } while (rep && off < b.length)
    return out
}
const same = (a, b) => a.length == b.length && a.every((x, i) => Math.abs(x - b[i]) <= 1e-9 * Math.max(1, Math.abs(x)))

// every reading format in the catalogue, plus the ones the panels and practice modules send
const fmts = new Set(["u0.16", "u8", "u16", "u32", "i16.16", "i1.15", "u0.8", "i1.15 i1.15", "u16 u0.16 u16", "f64", "u32 u32", "r: u16", "r: u8 u8 u8", "i22.10", "u22.10", "i12.20 i12.20 i12.20", "u16.16", "u64"])
const cd = fs.readFileSync(path.join(ROOT, "catdata.ts"), "utf8")
const PAIRS = Buffer.from(cd.match(/PAIRS = hex`([0-9a-f]*)`/)[1], "hex"), OFFS = Buffer.from(cd.match(/OFFS = hex`([0-9a-f]*)`/)[1], "hex"), TEXT = Buffer.from(cd.match(/TEXT = hex`([0-9a-f]*)`/)[1], "hex")
const COUNT = +cd.match(/export const COUNT = (\d+)/)[1]
function expand(c, out) { const a = PAIRS[c * 2]; if (!a) { out.push(c); return } expand(a, out); expand(PAIRS[c * 2 + 1], out) }
function str(id) { const out = []; for (let k = OFFS.readUInt16LE(id * 2); k < OFFS.readUInt16LE(id * 2 + 2); k++) expand(TEXT[k], out); return Buffer.from(out).toString() }
for (let i = 0; i < COUNT; i++) { const f = str(i * 5).split("|")[5]; if (f) fmts.add(f) }

for (const fmt of fmts) {
    const f = cat.fmtOf(fmt)
    check(f.ok, fmt + ": parsed")
    check(cat.fmtOf(fmt) === f, fmt + ": parsed once, then reused")
    for (let t = 0; t < 30; t++) {
        // random bytes, sometimes cut short, sometimes repeated
        const n = f.size * (fmt.startsWith("r:") ? 1 + (t % 4) : 1) - (t % 7 == 6 ? 1 : 0)
        const raw = Buffer.alloc(Math.max(0, n))
        for (let k = 0; k < raw.length; k++) raw[k] = Math.floor(Math.random() * 256)
        if (/f/.test(fmt)) raw.writeUInt32LE(0, 0)          // keep floats finite
        const want = refUnpack(raw, fmt)
        const got = cat.unpack(new PBuf(raw), fmt)
        check(same(Array.from(got), want), fmt + ": unpack " + raw.toString("hex"))
        // unpackInto: same numbers times mul, in the array it was given
        const arr = [9, 9, 9, 9, 9, 9, 9, 9, 9]
        const cnt = cat.unpackInto(new PBuf(raw), f, arr, 100)
        check(cnt == want.length && arr.length == want.length, fmt + ": unpackInto count")
        check(same(arr, want.map(v => v * 100)), fmt + ": unpackInto values")
        // pack what was read: the same bytes back (whole rounds only)
        // (64-bit whole numbers are clamped to 32 bits when packed, as before: skip those)
        if (want.length && raw.length % f.size == 0 && !/f/.test(fmt) && !/64/.test(fmt)) {
            const b = cat.pack(fmt, want)
            check(b.b.equals(raw), fmt + ": pack gives the bytes back")
        }
    }
}
// pack clamps whole numbers into range
check(cat.pack("u8", [300]).b[0] == 255, "u8 clamps high")
check(cat.pack("u8", [-5]).b[0] == 0, "u8 clamps low")
check(cat.pack("i16.16", [-90]).b.readInt32LE(0) == -90 * 65536, "i16.16 servo angle")
check(cat.pack("u0.16", [0.5]).b.readUInt16LE(0) == 32768, "u0.16 half")
check(cat.pack("r: u8", []).length == 0, "repeated format, no values: empty")
check(!cat.fmtOf("s").ok && !cat.numeric("") && !cat.numeric("b[8]"), "text formats are not numeric")

console.log(pass + " passed, " + fail + " failed")
process.exit(fail ? 1 : 0)
