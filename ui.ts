// ============================================================
//  SENSOR:LAB - drawing helpers, number formatting, widgets
//  Palette (pxt.json): 1 white 2 red 3 dark red 4 orange 5 yellow
//  6 sky 7 brown 8 blue 9 navy 10 green 11 dark green 12 purple
//  13 grey 14 dark grey 15 ink (background)
// ============================================================

namespace ui {
    export const W = 160
    export let H = 120
    export const TOP = 12           // content starts under the header
    export function bottom() { return H - 11 }   // content ends above the footer

    const GROUP_COL = [5, 6, 8, 12, 4, 10, 2, 13, 5, 12, 4, 14]
    export function groupColor(g: number) { return GROUP_COL[g % GROUP_COL.length] }

    // ---------- numbers ----------
    export function num(v: number, dec: number): string {
        if (v === undefined || v === null || isNaN(v)) return "--"
        if (dec <= 0) return "" + Math.round(v)
        let p = 1
        for (let i = 0; i < dec; i++) p *= 10
        let n = Math.round(v * p)
        const neg = n < 0
        if (neg) n = -n
        const ip = Math.idiv(n, p)
        let fr = "" + (n % p)
        while (fr.length < dec) fr = "0" + fr
        return (neg ? "-" : "") + ip + "." + fr
    }
    export function clamp(v: number, a: number, b: number) { return v < a ? a : v > b ? b : v }
    export function norm(v: number, lo: number, hi: number) {
        if (hi <= lo) return 0.5
        return clamp((v - lo) / (hi - lo), 0, 1)
    }
    export function hex(n: number, digits: number): string {
        const H = "0123456789abcdef"
        let s = ""
        for (let i = digits - 1; i >= 0; i--) s += H.charAt((n >>> (i * 4)) & 15)
        return s
    }
    export function secs(ms: number): string {
        let s = Math.idiv(ms, 1000)
        if (s < 60) return s + "s"
        const m = Math.idiv(s, 60)
        s = s % 60
        if (m < 60) return m + ":" + (s < 10 ? "0" : "") + s
        const h = Math.idiv(m, 60)
        const mm = m % 60
        return h + "h" + (mm < 10 ? "0" : "") + mm
    }

    // ---------- text ----------
    export function wrap(s: string, cols: number): string[] {
        const out: string[] = []
        const paras = s.split("\n")
        for (const p of paras) {
            const words = p.split(" ")
            let line = ""
            for (const w0 of words) {
                let w = w0
                while (w.length > cols) {          // very long word
                    if (line.length) { out.push(line); line = "" }
                    out.push(w.substr(0, cols))
                    w = w.substr(cols)
                }
                if (!line.length) line = w
                else if (line.length + 1 + w.length <= cols) line += " " + w
                else { out.push(line); line = w }
            }
            out.push(line)
        }
        return out
    }
    export function fit(s: string, cols: number): string {
        return s.length <= cols ? s : s.substr(0, cols - 1) + "."
    }
    export function print(t: Image, s: string, x: number, y: number, c: number) {
        t.print(s, x, y, c, image.font8)
    }
    export function small(t: Image, s: string, x: number, y: number, c: number) {
        t.print(s, x, y, c, image.font5)
    }
    export function center(t: Image, s: string, cx: number, y: number, c: number) {
        t.print(s, cx - s.length * 3, y, c, image.font8)
    }
    export function right(t: Image, s: string, rx: number, y: number, c: number) {
        t.print(s, rx - s.length * 6, y, c, image.font8)
    }
    export function outlined(t: Image, s: string, x: number, y: number, c: number, o: number) {
        t.print(s, x - 1, y, o, image.font8)
        t.print(s, x + 1, y, o, image.font8)
        t.print(s, x, y - 1, o, image.font8)
        t.print(s, x, y + 1, o, image.font8)
        t.print(s, x, y, c, image.font8)
    }
    // big digits: font8 scaled x2
    let bigBuf: Image = null
    export function big(t: Image, s: string, cx: number, y: number, c: number) {
        const w = s.length * 6
        if (!bigBuf || bigBuf.width < w) bigBuf = image.create(Math.max(w, 60), 8)
        bigBuf.fill(0)
        bigBuf.print(s, 0, 0, c, image.font8)
        const x0 = cx - w
        for (let x = 0; x < w; x++)
            for (let yy = 0; yy < 8; yy++)
                if (bigBuf.getPixel(x, yy)) t.fillRect(x0 + x * 2, y + yy * 2, 2, 2, c)
    }

    // off-screen canvas used to clip scene drawing to a box
    let cv: Image = null
    export function canvas(w: number, h: number): Image {
        if (!cv || cv.width != w || cv.height != h) cv = image.create(w, h)
        return cv
    }

    // ---------- frames ----------
    export function header(t: Image, title: string, rightText: string) {
        t.fillRect(0, 0, W, 11, 9)
        t.fillRect(0, 11, W, 1, 8)
        print(t, fit(title, rightText ? 25 - rightText.length : 26), 2, 2, 1)
        if (rightText) right(t, rightText, W - 2, 2, 5)
    }
    export function footer(t: Image, hint: string) {
        const y = H - 10
        t.fillRect(0, y, W, 10, 14)
        if (hint.length > 26) hint = hint.split("  ").join(" ")
        small(t, fit(hint, 26), 2, y + 3, 1)
    }
    export function panel(t: Image, x: number, y: number, w: number, h: number, fill: number, border: number) {
        t.fillRect(x, y, w, h, fill)
        t.drawRect(x, y, w, h, border)
    }
    export function bar(t: Image, x: number, y: number, w: number, h: number, f: number, c: number, bg: number) {
        t.fillRect(x, y, w, h, bg)
        const fw = Math.round(clamp(f, 0, 1) * w)
        if (fw > 0) t.fillRect(x, y, fw, h, c)
    }
    export function check(t: Image, x: number, y: number, on: boolean) {
        t.drawRect(x, y, 7, 7, on ? 10 : 13)
        if (on) {
            t.drawLine(x + 1, y + 3, x + 3, y + 5, 10)
            t.drawLine(x + 3, y + 5, x + 6, y, 10)
        }
    }
    export function star(t: Image, cx: number, cy: number, c: number) {
        t.fillTriangle(cx, cy - 4, cx - 4, cy + 3, cx + 4, cy + 3, c)
        t.fillTriangle(cx, cy + 5, cx - 4, cy - 1, cx + 4, cy - 1, c)
    }
    export function tag(t: Image, x: number, y: number, s: string, c: number) {
        t.fillRect(x, y, s.length * 6 + 3, 9, c)
        print(t, s, x + 2, y + 1, 15)
    }

    // ---------- scrolling list helper ----------
    export class List {
        sel = 0
        top = 0
        constructor(public rows: number) { }
        move(d: number, n: number) {
            if (n <= 0) { this.sel = 0; return }
            this.sel = (this.sel + d + n) % n
            this.keep(n)
        }
        keep(n: number) {
            if (this.sel >= n) this.sel = Math.max(0, n - 1)
            if (this.sel < this.top) this.top = this.sel
            if (this.sel >= this.top + this.rows) this.top = this.sel - this.rows + 1
            if (this.top > Math.max(0, n - this.rows)) this.top = Math.max(0, n - this.rows)
        }
        scrollbar(t: Image, x: number, y: number, h: number, n: number) {
            if (n <= this.rows) return
            t.fillRect(x, y, 2, h, 14)
            const bh = Math.max(4, Math.idiv(h * this.rows, n))
            const by = y + Math.idiv((h - bh) * this.top, Math.max(1, n - this.rows))
            t.fillRect(x, by, 2, bh, 8)
        }
    }
}

// ------------------------------------------------------------
//  Copyright on the home screen, the same on every Cytron
//  Education ARCADE:BIT program: "(c) 2026 Cytron Technologies
//  Sdn Bhd. / All rights reserved." in the 3x5 font above the footer.
// ------------------------------------------------------------
namespace ui {
    const TINY_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-/+()!?,"
    const TINY = [
        0x2BED, 0x6BAE, 0x3923, 0x6B6E, 0x79A7, 0x79A4, 0x396B, 0x5BED, 0x7497, 0x126A,
        0x5BAD, 0x4927, 0x5FED, 0x6B6D, 0x2B6A, 0x6BA4, 0x2B73, 0x6BAD, 0x388E, 0x7492,
        0x5B6F, 0x5B6A, 0x5BFD, 0x5AAD, 0x5A92, 0x72A7, 0x7B6F, 0x2C97, 0x62A7, 0x628E,
        0x5BC9, 0x798E, 0x39EF, 0x7292, 0x7BEF, 0x7BCE, 0x0002, 0x0410, 0x01C0, 0x12A4,
        0x05D0, 0x2922, 0x224A, 0x2482, 0x6282, 0x0014
    ]

    /** width in pixels of s in the 3x5 font (the copyright sign is 8 wide) */
    export function tinyWidth(s: string): number {
        let w = 0
        for (let i = 0; i < s.length; i++) w += s.charCodeAt(i) == 169 ? 8 : 4
        return w
    }

    /** 3x5 capitals, digits and a little punctuation; lower case is drawn as capitals */
    export function tiny(t: Image, s: string, x: number, y: number, col: number) {
        for (let i = 0; i < s.length; i++) {
            const code = s.charCodeAt(i)
            if (code == 169) {
                // copyright sign: a ring with a small C inside
                t.drawCircle(x + 3, y + 2, 3, col)
                t.setPixel(x + 3, y + 1, col)
                t.setPixel(x + 4, y + 1, col)
                t.setPixel(x + 2, y + 2, col)
                t.setPixel(x + 3, y + 3, col)
                t.setPixel(x + 4, y + 3, col)
                x += 8
                continue
            }
            let ch = s.charAt(i)
            if (code >= 97 && code <= 122) ch = String.fromCharCode(code - 32)
            const g = TINY_CHARS.indexOf(ch)
            if (g >= 0) {
                const bits = TINY[g]
                for (let r = 0; r < 5; r++)
                    for (let k = 0; k < 3; k++)
                        if ((bits >> (14 - r * 3 - k)) & 1) t.setPixel(x + k, y + r, col)
            }
            x += 4
        }
    }
    export function tinyCenterAt(t: Image, s: string, cx: number, y: number, col: number) {
        tiny(t, s, cx - (tinyWidth(s) >> 1), y, col)
    }

    /** the two copyright lines, just above the footer */
    export function copyright(t: Image) {
        const y = H - 22
        tinyCenterAt(t, "\u00A9 2026 Cytron Technologies Sdn Bhd.", 80, y, 13)
        tinyCenterAt(t, "All rights reserved.", 80, y + 6, 13)
    }
}
