// ============================================================
//  SENSOR:LAB - sample storage and line graphs
// ============================================================

namespace graph {
    // float32 samples; when full, the oldest sample is dropped (ring)
    // unless `fixed` is set (then push() refuses: used by the logger)
    export class Series {
        data: Buffer
        n = 0
        head = 0
        constructor(public cap: number, public fixed: boolean) {
            this.data = Buffer.create(cap * 4)
        }
        push(v: number): boolean {
            if (this.n < this.cap) {
                this.data.setNumber(NumberFormat.Float32LE, ((this.head + this.n) % this.cap) * 4, v)
                this.n++
                return true
            }
            if (this.fixed) return false
            this.data.setNumber(NumberFormat.Float32LE, this.head * 4, v)
            this.head = (this.head + 1) % this.cap
            return true
        }
        get(i: number): number {
            return this.data.getNumber(NumberFormat.Float32LE, ((this.head + i) % this.cap) * 4)
        }
        clear() { this.n = 0; this.head = 0 }
    }

    export class Stats {
        constructor() { }
        min = 0
        max = 0
        avg = 0
        n = 0
    }
    export function stats(s: Series, from: number, count: number): Stats {
        const r = new Stats()
        let sum = 0
        for (let i = from; i < from + count && i < s.n; i++) {
            const v = s.get(i)
            if (isNaN(v)) continue
            if (r.n == 0 || v < r.min) r.min = v
            if (r.n == 0 || v > r.max) r.max = v
            sum += v
            r.n++
        }
        r.avg = r.n ? sum / r.n : 0
        return r
    }

    // "nice" axis range around lo..hi
    export function niceRange(lo: number, hi: number, fixedLo: number, fixedHi: number): number[] {
        if (fixedHi > fixedLo) {
            lo = Math.min(lo, fixedLo)
            hi = Math.max(hi, fixedHi)
            if (lo >= fixedLo && hi <= fixedHi) return [fixedLo, fixedHi]
        }
        if (hi - lo < 1e-6) { lo -= 1; hi += 1 }
        const pad = (hi - lo) * 0.1
        return [lo - pad, hi + pad]
    }

    // draws one series as a line inside the box; returns nothing
    export function line(t: Image, s: Series, from: number, count: number, lo: number, hi: number, x: number, y: number, w: number, h: number, c: number) {
        if (count < 1) return
        let px = -1, py = 0
        const span = hi - lo
        for (let i = 0; i < count; i++) {
            const k = from + i
            if (k >= s.n) break
            const v = s.get(k)
            if (isNaN(v)) { px = -1; continue }
            const xx = x + (count <= 1 ? 0 : Math.idiv(i * (w - 1), count - 1))
            const yy = y + h - 1 - Math.round(ui.clamp((v - lo) / span, 0, 1) * (h - 1))
            if (px >= 0) t.drawLine(px, py, xx, yy, c)
            else t.setPixel(xx, yy, c)
            px = xx; py = yy
        }
    }

    export function frame(t: Image, x: number, y: number, w: number, h: number, lo: number, hi: number, dec: number) {
        t.fillRect(x, y, w, h, 15)
        for (let i = 1; i < 4; i++) {
            const gy = y + Math.idiv(h * i, 4)
            for (let gx = x; gx < x + w; gx += 4) t.setPixel(gx, gy, 14)
        }
        t.drawRect(x - 1, y - 1, w + 2, h + 2, 14)
        ui.small(t, ui.num(hi, dec), x + 1, y + 1, 13)
        ui.small(t, ui.num(lo, dec), x + 1, y + h - 6, 13)
    }
}
