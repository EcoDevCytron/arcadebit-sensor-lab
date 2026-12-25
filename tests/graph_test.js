// graph.ts tests: the cached statistics and pixel rows give the same answers as
// working everything out from scratch.  node tests/graph_test.js
// (runs graph.ts in Node with a small stand-in for the MakeCode Buffer and Image)
const fs = require("fs"), path = require("path"), vm = require("vm")
const ROOT = path.join(__dirname, "..")
const ts = require(path.join(ROOT, "node_modules/pxt-core/built/web/typescript.js"))

let pass = 0, fail = 0
function check(ok, what) { if (ok) pass++; else { fail++; if (fail < 30) console.log("FAIL: " + what) } }

// ---------- stand-ins ----------
const F32 = 1
class PBuf {
    constructor(n) { this.b = Buffer.alloc(n); this.length = n }
    static create(n) { return new PBuf(n) }
    getNumber(f, o) { return this.b.readFloatLE(o) }
    setNumber(f, o, v) { this.b.writeFloatLE(v, o) }
    fill(v) { this.b.fill(v) }
}
const proxy = { get: (t, k) => typeof k == "string" && /^\d+$/.test(k) ? t.b[+k] : t[k], set: (t, k, v) => { if (/^\d+$/.test(k)) t.b[+k] = v; else t[k] = v; return true } }
const lines = []
class FakeImage {
    setPixel(x, y, c) { lines.push([x, y, x, y]) }
    drawLine(x1, y1, x2, y2, c) { lines.push([x1, y1, x2, y2]) }
    fillRect() { } drawRect() { }
}
const ctx = {
    Buffer: { create: n => new Proxy(new PBuf(n), proxy) },
    NumberFormat: { Float32LE: F32 },
    Math: Object.assign(Object.create(Math), { idiv: (a, b) => (a / b) | 0 }),
    isNaN,
    ui: { clamp: (v, a, b) => v < a ? a : v > b ? b : v, small() { }, num: v => "" + v },
}
vm.createContext(ctx)
vm.runInContext(ts.transpile(fs.readFileSync(path.join(ROOT, "graph.ts"), "utf8"), { target: ts.ScriptTarget.ES2017 }), ctx)
const graph = ctx.graph
const f32 = v => { const b = Buffer.alloc(4); b.writeFloatLE(v); return b.readFloatLE(0) }

// brute force over a plain list of what the series should hold
function brute(list, from, count) {
    let n = 0, mn = 0, mx = 0, sum = 0
    for (let i = from; i < from + count && i < list.length; i++) {
        const v = list[i]
        if (isNaN(v)) continue
        if (!n || v < mn) mn = v
        if (!n || v > mx) mx = v
        sum += v; n++
    }
    return { n, min: mn, max: mx, avg: n ? sum / n : 0 }
}

// ---------- 1. running statistics, many random series ----------
const kinds = [
    () => Math.random() * 100,                        // noise
    i => Math.sin(i / 7) * 50,                        // a wave
    i => Math.min(1, Math.max(0, Math.sin(i / 5) * 2)),   // a wave that sits at 0 and 1 (many equal extremes)
    i => Math.round(Math.random() * 3),               // few distinct values
    i => Math.random() < 0.1 ? NaN : i * 0.5,         // rising, with gaps
]
for (let t = 0; t < 400; t++) {
    const cap = 1 + Math.floor(Math.random() * 160)
    const fixed = t % 5 == 0
    const gen = kinds[t % kinds.length]
    const s = new graph.Series(cap, fixed)
    const list = []
    const steps = Math.floor(Math.random() * cap * 4)
    for (let i = 0; i < steps; i++) {
        const v = f32(gen(i))
        const want = !fixed || list.length < cap
        const ok = s.push(v)
        if (ok) { list.push(v); if (list.length > cap) list.shift() }
        check(ok == want, "push result")
        if (i % 7 == 0 || i == steps - 1) {
            const a = graph.stats(s, 0, s.n), b = brute(list, 0, list.length)
            const same = a.n == b.n && (!b.n || (a.min == b.min && a.max == b.max && Math.abs(a.avg - b.avg) <= 1e-6 * Math.max(1, Math.abs(b.avg)) + 1e-3))
            check(same, `stats kind ${t % kinds.length} cap ${cap} step ${i}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`)
            // a window
            const from = Math.floor(Math.random() * Math.max(1, list.length)), cnt = 1 + Math.floor(Math.random() * cap)
            const w = graph.stats(s, from, cnt), wb = brute(list, from, cnt)
            check(w.n == wb.n && (!wb.n || (w.min == wb.min && w.max == wb.max)), `window stats ${from}+${cnt}`)
            if (from > 0 || from + cnt < s.n) check(graph.stats(s, from, cnt) === w, "window stats memo reused")
        }
        if (Math.random() < 0.01) { s.clear(); list.length = 0 }
    }
    check(s.n == list.length, "length")
    for (let i = 0; i < list.length; i++) if (!(s.get(i) === list[i] || (isNaN(s.get(i)) && isNaN(list[i])))) { check(false, "get " + i); break }
}

// ---------- 2. line(): cached rows draw the same as working each one out ----------
function expected(list, from, count, lo, hi, x, y, w, h) {
    const out = []
    let px = -1, py = 0
    for (let i = 0; i < count; i++) {
        const k = from + i
        if (k >= list.length) break
        const v = list[k]
        if (isNaN(v)) { px = -1; continue }
        const xx = x + (count <= 1 ? 0 : Math.floor(i * (w - 1) / (count - 1)))
        const q = Math.round(Math.min(1, Math.max(0, (v - lo) / (hi - lo))) * 253)     // stored at 0..253
        const yy = y + h - 1 - Math.floor((q * (h - 1) + 126) / 253)
        out.push(px >= 0 ? [px, py, xx, yy] : [xx, yy, xx, yy])
        px = xx; py = yy
    }
    return out
}
// is point (px, py) on the pixel line from (x1, y1) to (x2, y2)? (vertical strokes and joins)
function onSeg(px, py, x1, y1, x2, y2) {
    if (x1 == x2) return px == x1 && py >= Math.min(y1, y2) && py <= Math.max(y1, y2)
    return (px == x1 && py == y1) || (px == x2 && py == y2)
}
for (let t = 0; t < 300; t++) {
    const cap = 2 + Math.floor(Math.random() * 500)
    const s = new graph.Series(cap, false)
    const list = []
    let lo = -10, hi = 10
    for (let step = 0; step < 6; step++) {
        const add = Math.floor(Math.random() * cap)
        for (let i = 0; i < add; i++) {
            const v = f32(Math.random() < 0.05 ? NaN : (Math.random() - 0.5) * 30)
            s.push(v); list.push(v); if (list.length > cap) list.shift()
        }
        if (Math.random() < 0.4) { lo = -5 - Math.random() * 20; hi = 5 + Math.random() * 20 }   // a new range
        const h = 2 + Math.floor(Math.random() * 120), w = 50 + Math.floor(Math.random() * 100)
        const from = Math.floor(Math.random() * Math.max(1, list.length / 2)), count = 1 + Math.floor(Math.random() * cap)
        lines.length = 0
        graph.line(new FakeImage(), s, from, count, lo, hi, 2, 14, w, h, 5)
        const exp = expected(list, from, count, lo, hi, 2, 14, w, h)
        if (count <= w) check(JSON.stringify(lines) == JSON.stringify(exp), `line cap ${cap} from ${from} count ${count}`)
        else {
            // one stroke per column: every sample's point is on a drawn stroke, nothing leaves the box,
            // and at most 2 strokes per column
            const on = (px, py) => lines.some(([x1, y1, x2, y2]) => onSeg(px, py, x1, y1, x2, y2))
            let missing = 0
            for (const [x1, y1] of exp) if (!on(x1, y1)) missing++
            check(missing == 0, `column strokes cover every sample (missing ${missing}) count ${count} w ${w}`)
            check(lines.every(([x1, y1, x2, y2]) => Math.min(x1, x2) >= 2 && Math.max(x1, x2) <= 2 + w - 1 && Math.min(y1, y2) >= 14 && Math.max(y1, y2) <= 14 + h - 1), "strokes inside the box")
            check(lines.length <= 2 * w, `at most 2 strokes per column (${lines.length} for w ${w})`)
        }
    }
}

// ---------- 3. Axis: steady while the data fits, follows it when it doesn't ----------
{
    const a = new graph.Axis()
    const r1 = a.fit(0, 10, 0, 0)
    check(r1[0] < 0 && r1[1] > 10, "axis pads the data")
    const r2 = a.fit(1, 9, 0, 0)
    check(r2[0] == r1[0] && r2[1] == r1[1], "axis keeps its range while the data fits")
    const r3 = a.fit(0, 30, 0, 0)
    check(r3[0] <= 0 && r3[1] >= 30, "axis grows with the data")
    const r4 = a.fit(14, 15, 0, 0)
    check(r4[1] - r4[0] < (r3[1] - r3[0]) * 0.5 && r4[0] <= 14 && r4[1] >= 15, "axis shrinks when the data only fills a little of it")
    const b = new graph.Axis()
    const f = b.fit(20, 30, 0, 100)
    check(f[0] == 0 && f[1] == 100, "axis uses the module's fixed range when the data is inside it")
}

console.log(pass + " passed, " + fail + " failed")
process.exit(fail ? 1 : 0)
