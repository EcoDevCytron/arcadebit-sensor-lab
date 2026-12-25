// ============================================================
//  SENSOR:LAB - sample storage and line graphs
// ============================================================

namespace graph {
    // float32 samples; when full, the oldest sample is dropped (ring)
    // unless `fixed` is set (then push() refuses: used by the logger).
    // Numbers with fractions are slow on the micro:bit, so a series also keeps
    //  * its running min / max / sum, so stats() of the whole series is instant
    //  * each sample's pixel row for the last range it was drawn with, so a
    //    redraw only works out the rows of new samples (see line())
    export class Series {
        data: Buffer
        n = 0
        head = 0
        ver = 0                    // changes on every push / clear
        // running statistics of all n samples (NaN skipped)
        mn = 0
        mx = 0
        sum = 0
        cnt = 0
        nMn = 0                    // how many samples equal mn / mx
        nMx = 0
        exact = true               // false: an extreme value was dropped, recount
        // last windowed stats() call, kept while the data doesn't change
        memo: Stats = null
        memoVer = -1
        memoFrom = -1
        memoCount = -1
        // each sample's height in range pyLo..pyHi as 0..253 (0 = bottom); 255 = not worked out,
        // 254 = no value. Kept apart from the box height, so another chart size needs no new sums.
        py: Buffer
        pyLo = 0
        pyHi = 0
        pyOk = false
        constructor(public cap: number, public fixed: boolean) {
            this.data = Buffer.create(cap * 4)
            this.py = Buffer.create(cap)
            this.py.fill(255)
        }
        push(v: number): boolean {
            let slot: number
            if (this.n < this.cap) {
                slot = (this.head + this.n) % this.cap
                this.n++
            } else {
                if (this.fixed) return false
                slot = this.head
                const old = this.data.getNumber(NumberFormat.Float32LE, slot * 4)
                if (!isNaN(old)) {
                    this.cnt--
                    this.sum -= old
                    // only when the last copy of the min or max leaves does it need a recount
                    if (old <= this.mn && --this.nMn <= 0) this.exact = false
                    if (old >= this.mx && --this.nMx <= 0) this.exact = false
                }
                this.head = (this.head + 1) % this.cap
            }
            this.data.setNumber(NumberFormat.Float32LE, slot * 4, v)
            // read back: the stored float32 is what get() returns
            v = this.data.getNumber(NumberFormat.Float32LE, slot * 4)
            if (!isNaN(v)) {
                this.note(v)
                this.cnt++
                this.sum += v
            }
            this.py[slot] = 255
            this.ver++
            return true
        }
        // a new value against the running min / max (and how many share them)
        private note(v: number) {
            if (this.cnt == 0 || v < this.mn) { this.mn = v; this.nMn = 1 }
            else if (v == this.mn) this.nMn++
            if (this.cnt == 0 || v > this.mx) { this.mx = v; this.nMx = 1 }
            else if (v == this.mx) this.nMx++
        }
        get(i: number): number {
            return this.data.getNumber(NumberFormat.Float32LE, ((this.head + i) % this.cap) * 4)
        }
        clear() {
            this.n = 0; this.head = 0; this.ver++
            this.mn = 0; this.mx = 0; this.sum = 0; this.cnt = 0; this.nMn = 0; this.nMx = 0; this.exact = true
            this.py.fill(255)
        }
        // count the running statistics again from the samples
        recount() {
            this.mn = 0; this.mx = 0; this.sum = 0; this.cnt = 0; this.nMn = 0; this.nMx = 0
            for (let i = 0; i < this.n; i++) {
                const v = this.get(i)
                if (isNaN(v)) continue
                this.note(v)
                this.sum += v
                this.cnt++
            }
            this.exact = true
        }
    }

    export class Stats {
        constructor() { }
        min = 0
        max = 0
        avg = 0
        n = 0
    }
    export function stats(s: Series, from: number, count: number): Stats {
        if (from <= 0 && from + count >= s.n) {
            // the whole series: the running values
            if (!s.exact) s.recount()
            const r = new Stats()
            r.n = s.cnt
            if (r.n) { r.min = s.mn; r.max = s.mx; r.avg = s.sum / s.cnt }
            return r
        }
        if (s.memo && s.memoVer == s.ver && s.memoFrom == from && s.memoCount == count) return s.memo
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
        s.memo = r; s.memoVer = s.ver; s.memoFrom = from; s.memoCount = count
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

    // a y axis that keeps its range while the data still fits it and fills at
    // least 40% of it, so graphs don't jump (and line() can reuse its pixel rows)
    export class Axis {
        lo = 0
        hi = 0
        ok = false
        constructor() { }
        fit(lo: number, hi: number, fixedLo: number, fixedHi: number): number[] {
            const r = niceRange(lo, hi, fixedLo, fixedHi)
            if (this.ok && r[0] >= this.lo && r[1] <= this.hi && (r[1] - r[0]) >= (this.hi - this.lo) * 0.4)
                return [this.lo, this.hi]
            if (!(fixedHi > fixedLo && r[0] == fixedLo && r[1] == fixedHi)) {
                // some headroom, so a slowly rising value doesn't change the range every sample
                const p = (r[1] - r[0]) * 0.15
                r[0] -= p
                r[1] += p
            }
            this.lo = r[0]
            this.hi = r[1]
            this.ok = true
            return r
        }
        reset() { this.ok = false }
    }

    // draws samples from..from+count-1 of a series as a line inside the box
    // (the series keeps their pixel rows, so only new samples cost float maths)
    export function line(t: Image, s: Series, from: number, count: number, lo: number, hi: number, x: number, y: number, w: number, h: number, c: number) {
        if (count < 1 || h < 1) return
        if (!s.pyOk || s.pyLo != lo || s.pyHi != hi) {
            s.py.fill(255)
            s.pyLo = lo; s.pyHi = hi; s.pyOk = true
        }
        const span = hi - lo
        const base = y + h - 1
        const end = Math.min(count, s.n - from)
        if (count <= w) {
            // a point per sample, joined up
            let px = -1, py = 0
            for (let i = 0; i < end; i++) {
                const row = rowOf(s, from + i, lo, span, h)
                if (row < 0) { px = -1; continue }
                const xx = x + (count <= 1 ? 0 : Math.idiv(i * (w - 1), count - 1))
                const yy = base - row
                if (px >= 0) t.drawLine(px, py, xx, yy, c)
                else t.setPixel(xx, yy, c)
                px = xx; py = yy
            }
            return
        }
        // more samples than pixel columns: each column gets one stroke from its lowest to its
        // highest sample (so spikes still show), joined to the column before
        let col = -1, has = false, cFirst = 0, cLast = 0, cMin = 0, cMax = 0
        let prevX = -1, prevRow = 0
        for (let i = 0; i <= end; i++) {
            const xx = i < end ? x + Math.idiv(i * (w - 1), count - 1) : -1
            if (xx != col) {
                // finish the column before
                if (has) {
                    if (prevX >= 0) t.drawLine(prevX, base - prevRow, col, base - cFirst, c)
                    if (cMin != cMax) t.drawLine(col, base - cMin, col, base - cMax, c)
                    else t.setPixel(col, base - cMin, c)
                    prevX = col; prevRow = cLast
                } else prevX = -1
                if (i == end) break
                col = xx
                has = false
            }
            const row = rowOf(s, from + i, lo, span, h)
            if (row < 0) continue           // no value: an all-empty column breaks the line
            if (!has) { has = true; cFirst = row; cMin = row; cMax = row }
            else { if (row < cMin) cMin = row; if (row > cMax) cMax = row }
            cLast = row
        }
    }

    // pixel row of sample k in a box h high (0 = bottom, -1 = no value); the float sum is done
    // once per range, after that it is whole numbers only
    function rowOf(s: Series, k: number, lo: number, span: number, h: number): number {
        const slot = (s.head + k) % s.cap
        let q = s.py[slot]
        if (q == 255) {
            const v = s.data.getNumber(NumberFormat.Float32LE, slot * 4)
            q = isNaN(v) ? 254 : Math.round(ui.clamp((v - lo) / span, 0, 1) * 253)
            s.py[slot] = q
        }
        if (q == 254) return -1
        return Math.idiv(q * (h - 1) + 126, 253)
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
