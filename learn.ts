// ============================================================
//  SENSOR:LAB - LEARN
//  Course list -> lesson (5 steps, unlocked in order):
//  0 MEET IT, 1 TRY IT, 2 HOW IT WORKS, 3 MEASURE, 4 QUIZ
//  Output modules skip MEASURE. Basics topics: pages + quiz.
// ============================================================

namespace learn {
    export const STEP_N = ["MEET IT", "TRY IT", "HOW IT WORKS", "MEASURE", "QUIZ"]
    const STEP_D = ["What it is + where used", "Challenges, checked live", "The science + Jacdac data", "Record and read a graph", "3 questions to finish"]

    export function ciOf(l: number): number { return cat.byKey(les.text(l, 7)) }
    export function isOutput(l: number): boolean { return cat.get(ciOf(l)).isOutput }
    export function stepsOf(l: number): number[] { return isOutput(l) ? [0, 1, 2, 4] : [0, 1, 2, 3, 4] }
    export function maxStars(l: number): number { return stepsOf(l).length }

    export function openLesson(l: number) { app.push(new LessonScr(l)) }

    // ---------------- course list ----------------
    export class CourseScr extends app.Scr {
        kinds: number[] = []    // 0 header, 1 basics topic, 2 lesson
        refs: number[] = []
        titles: string[] = []
        list = new ui.List(8)
        constructor() {
            super()
            this.add(0, 0, "JACDAC BASICS")
            for (let b = 0; b < les.BCOUNT; b++) this.add(1, b, les.basics(b, 0))
            let g = -1
            for (let i = 0; i < cat.COUNT; i++) {
                const e = cat.get(i)
                if (e.les < 0) continue
                if (e.group != g) { g = e.group; this.add(0, g, cat.groupName(g).toUpperCase()) }
                this.add(2, e.les, e.name)
            }
            this.list.sel = 1
        }
        add(k: number, r: number, s: string) { this.kinds.push(k); this.refs.push(r); this.titles.push(s) }
        key(k: number) {
            const n = this.kinds.length
            if (k == app.K_UP || k == app.K_DOWN || k == app.K_LEFT || k == app.K_RIGHT) {
                const d = k == app.K_UP ? -1 : k == app.K_DOWN ? 1 : k == app.K_LEFT ? -this.list.rows : this.list.rows
                if (Math.abs(d) > 1) this.list.sel = ui.clamp(this.list.sel + d, 0, n - 1)
                else this.list.move(d, n)
                let guard = 0
                while (this.kinds[this.list.sel] == 0 && guard++ < n) this.list.move(d > 0 ? 1 : -1, n)
                this.list.keep(n)
                sfx.move()
            } else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A) {
                sfx.select()
                const kind = this.kinds[this.list.sel], r = this.refs[this.list.sel]
                if (kind == 1) openBasics(r)
                else if (kind == 2) openLesson(r)
            }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "LEARN", save.totalStars() + " stars")
            const y0 = ui.TOP + 2
            this.list.rows = Math.idiv(ui.bottom() - y0, 11)
            this.list.keep(this.kinds.length)
            for (let r = 0; r < this.list.rows; r++) {
                const i = this.list.top + r
                if (i >= this.kinds.length) break
                const y = y0 + r * 11
                const kind = this.kinds[i], ref = this.refs[i]
                if (kind == 0) {
                    t.fillRect(0, y + 4, ui.W - 3, 1, 14)
                    const s = this.titles[i]
                    t.fillRect(4, y, s.length * 4 + 4, 9, 15)
                    ui.small(t, s, 6, y + 2, ref == 0 && i == 0 ? 8 : ui.groupColor(ref))
                    continue
                }
                const sel = i == this.list.sel
                if (sel) t.fillRect(0, y - 1, ui.W - 3, 11, 9)
                ui.print(t, ui.fit(this.titles[i], kind == 1 ? 21 : 17), 6, y, sel ? 5 : 1)
                if (kind == 1) {
                    const b = save.basics(ref)
                    ui.check(t, ui.W - 22, y, (b & 2) != 0)
                } else {
                    const n = save.stars(ref), mx = maxStars(ref)
                    for (let s = 0; s < mx; s++) t.fillRect(ui.W - 40 + s * 6, y + 2, 4, 4, s < n ? 5 : 14)
                    if (jd.firstOf(ciOf(ref))) t.fillCircle(ui.W - 46, y + 4, 2, 10)
                }
            }
            this.list.scrollbar(t, ui.W - 3, y0, ui.bottom() - y0, this.kinds.length)
            ui.footer(t, "A open  L/R page  B back")
        }
    }

    // ---------------- one lesson: step list ----------------
    export class LessonScr extends app.Scr {
        sel = 0
        steps: number[]
        ci: number
        constructor(public l: number) {
            super()
            this.steps = stepsOf(l)
            this.ci = ciOf(l)
        }
        enter() {
            // jump to the first unfinished step
            for (let i = 0; i < this.steps.length; i++) if (!save.stepDone(this.l, this.steps[i])) { this.sel = i; return }
        }
        unlocked(i: number) { return i == 0 || save.stepDone(this.l, this.steps[i - 1]) }
        key(k: number) {
            if (k == app.K_UP || k == app.K_DOWN) { this.sel = (this.sel + (k == app.K_UP ? this.steps.length - 1 : 1)) % this.steps.length; sfx.move() }
            else if (k == app.K_B) { app.pop(); sfx.back() }
            else if (k == app.K_A) {
                if (!this.unlocked(this.sel)) { app.toast("Finish the step above first"); sfx.denied(); return }
                sfx.select()
                const st = this.steps[this.sel], l = this.l
                if (st == 0) app.push(new PagesScr(cat.get(this.ci).name, meetPages(l), this.ci, () => { save.finish(l, 0); this.enter() }))
                else if (st == 1) app.push(new TryScr(l))
                else if (st == 2) app.push(new PagesScr("How it works", howPages(l), -1, () => { save.finish(l, 2); this.enter() }))
                else if (st == 3) app.push(new MeasureScr(l))
                else app.push(new QuizScr(les.text(l, 6).split("\n"), () => save.finish(l, 4)))
            } else if (k == app.K_MENU) {
                app.menu("LESSON", ["Add practice module", "Open in EXPLORE"], i => {
                    if (i == 0) { if (practice.add(this.ci)) app.toast("Practice module added") }
                    else {
                        const m = jd.firstOf(this.ci)
                        if (m) app.push(new explore.ModScr(m))
                        else app.toast("Not connected")
                    }
                })
            }
        }
        draw(t: Image) {
            const e = cat.get(this.ci)
            t.fill(15)
            ui.header(t, e.name, save.stars(this.l) + "/" + this.steps.length)
            const m = jd.firstOf(this.ci)
            ui.small(t, m ? (m.virt ? "practice module ready" : "module connected: " + m.short) : "module not connected (MENU: practice)", 3, 15, m ? 10 : 4)
            for (let i = 0; i < this.steps.length; i++) {
                const y = 23 + i * 17
                const st = this.steps[i]
                const sel = i == this.sel
                const done = save.stepDone(this.l, st)
                const open = this.unlocked(i)
                ui.panel(t, 2, y, ui.W - 4, 16, sel ? 9 : 14, sel ? 5 : 14)
                ui.print(t, (i + 1) + " " + STEP_N[st], 6, y + 1, open ? (sel ? 5 : 1) : 13)
                ui.small(t, ui.fit(STEP_D[st], 25), 6, y + 10, open ? 13 : 14)
                if (done) ui.star(t, ui.W - 12, y + 7, 5)
                else if (!open) { t.drawRect(ui.W - 15, y + 6, 7, 6, 13); t.drawRect(ui.W - 14, y + 3, 5, 4, 13) }
            }
            ui.footer(t, "A start  MENU more  B back")
        }
    }

    function meetPages(l: number): string[] {
        return [les.text(l, 0), "Used for: " + les.text(l, 2)]
    }
    function howPages(l: number): string[] {
        const e = cat.get(ciOf(l))
        let inside = "INSIDE JACDAC\nService: " + e.key + " (0x" + ui.hex(e.id, 8) + ")\n"
        if (e.isOutput) {
            const r = cat.regs(e.i).split(";").slice(0, 3).map(s => s.split(" ")[0])
            inside += "The brain SETS registers such as " + r.join(", ") + "."
            const c = cat.cmds(e.i)
            if (c) inside += " Commands: " + c.split(";").map(s => s.split(" ")[0]).join(", ") + "."
        } else {
            inside += "Reading: register 0x101, format " + e.fmt + "."
            if (e.mul != 1) inside += " The lab multiplies it by " + e.mul + " to show " + e.unit + "."
            const ev = cat.evs(e.i)
            if (ev) inside += " Events: " + ev.split(",").map(s => s.substr(s.indexOf(":") + 1)).join(", ") + "."
        }
        return [les.text(l, 1), "FUN FACT\n" + les.text(l, 3), inside]
    }

    export function openBasics(b: number) {
        const pages = les.basics(b, 1).split("\n")
        app.push(new PagesScr(les.basics(b, 0), pages, les.basics(b, 3) == "count" ? -2 : -1, () => {
            save.setBasics(b, 1)
            app.push(new QuizScr(les.basics(b, 2).split("\n"), () => save.setBasics(b, 2)))
        }))
    }

    // ---------------- text pages (optional live scene first) ----------------
    // scene >= 0: page 0 is the live picture of that catalog entry
    // scene == -2: show the number of connected modules on every page
    export class PagesScr extends app.Scr {
        page = 0
        n: number
        constructor(public title: string, public pages: string[], public scene: number, public done: () => void) {
            super()
            this.n = pages.length + (scene >= 0 ? 1 : 0)
        }
        key(k: number) {
            if (k == app.K_LEFT || k == app.K_UP) { if (this.page > 0) { this.page--; sfx.move() } }
            else if (k == app.K_RIGHT || k == app.K_A || k == app.K_DOWN) {
                if (this.page < this.n - 1) { this.page++; sfx.move() }
                else if (k == app.K_A) {
                    app.pop()
                    sfx.done()
                    if (this.done) this.done()
                }
            } else if (k == app.K_B) { app.pop(); sfx.back() }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, this.title, (this.page + 1) + "/" + this.n)
            const y = ui.TOP + 1
            if (this.scene >= 0 && this.page == 0) {
                const e = cat.get(this.scene)
                const m = jd.firstOf(this.scene)
                const h = ui.bottom() - y - 10
                if (e.isOutput) panels.draw(t, e, m, 0, y, ui.W, h)
                else scenes.draw(t, e, m && m.vals.length ? m.vals : demoVals(e), m, 0, y, ui.W, h)
                ui.small(t, m ? "LIVE from your module" : "DEMO - plug in a module to go live", 3, ui.bottom() - 8, m ? 10 : 4)
            } else {
                const text = this.pages[this.page - (this.scene >= 0 ? 1 : 0)]
                const lines = ui.wrap(text, 25)
                for (let i = 0; i < lines.length; i++) {
                    const first = i == 0 && (lines[0] == "FUN FACT" || lines[0] == "INSIDE JACDAC")
                    ui.print(t, lines[i], 4, y + 4 + i * 10, first ? 5 : 1)
                }
                if (this.scene == -2) ui.tag(t, 4, ui.bottom() - 12, "Modules connected now: " + jd.deviceCount, 10)
            }
            ui.footer(t, this.page < this.n - 1 ? "A/R next  L back  B close" : "A finish  L back  B close")
        }
    }

    // fake values for the DEMO picture: a slow wave across the range
    export function demoVals(e: cat.Entry): number[] {
        const p = 0.5 + 0.48 * Math.sin(control.millis() / 1500)
        const lo = e.lo, hi = e.hi > e.lo ? e.hi : 100
        const v: number[] = []
        const n = Math.max(1, e.width)
        for (let i = 0; i < n; i++) v.push(lo + (hi - lo) * (i == 0 ? p : 0.5 + 0.3 * Math.sin(control.millis() / 900 + i)))
        if (e.key == "accelerometer") { v[0] = Math.sin(control.millis() / 1500) * 0.7; v[1] = 0; v[2] = -0.7 }
        if (e.key == "real-time-clock") { const s = Math.idiv(control.millis(), 1000); v[0] = 2026; v[4] = 10; v[5] = Math.idiv(s, 60) % 60; v[6] = s % 60 }
        if (e.key == "matrix-keypad") return [Math.idiv(control.millis(), 800) % 16]
        if (e.key == "gamepad") v[0] = 0
        return v
    }

    // ---------------- TRY IT: live challenges ----------------
    export class Task {
        constructor() { }
        kind = ""
        a = 0          // field / event code / -
        b = 0          // value / count
        tag = ""
        text = ""
        lo = 1e30
        hi = -1e30
        cnt = 0
    }
    function parseTask(s: string): Task {
        const k = new Task()
        const bar = s.indexOf("|")
        const p = s.substr(0, bar).split(" ")
        k.text = s.substr(bar + 1)
        k.kind = p[0]
        if (k.kind == "do") { k.tag = p[1]; k.b = parseFloat(p[2]) }
        else { k.a = parseFloat(p[1]); k.b = parseFloat(p[2]) }
        return k
    }

    export class TryScr extends app.Scr {
        tasks: Task[]
        cur = 0
        ci: number
        m: jd.Mod = null
        doneT = 0
        finished = false
        constructor(public l: number) {
            super()
            this.ci = ciOf(l)
            this.tasks = les.text(l, 4).split("\n").map(parseTask)
        }
        enter() {
            lab.eventHook = (m: jd.Mod, code: number) => {
                const k = this.tasks[this.cur]
                if (m == this.m && k && k.kind == "event" && code == k.a) k.cnt++
            }
            lab.didHook = (m: jd.Mod, tag: string) => {
                const k = this.tasks[this.cur]
                if (k && k.kind == "do" && k.tag == tag) k.cnt++
            }
        }
        leave() { lab.eventHook = null; lab.didHook = null }
        tick() {
            if (!this.m || jd.mods.indexOf(this.m) < 0) this.m = jd.firstOf(this.ci)
            const k = this.tasks[this.cur]
            if (!k || this.finished) return
            if (this.doneT) {
                if (control.millis() - this.doneT > 1200) {
                    this.doneT = 0
                    this.cur++
                    if (this.cur >= this.tasks.length) {
                        this.finished = true
                        save.finish(this.l, 1)
                        sfx.done()
                        this.leave()
                        app.replace(new app.Msg("CHALLENGE COMPLETE!", "Great work! You finished every TRY IT challenge. The next step is now open.", null))
                    }
                }
                return
            }
            const m = this.m
            if (!m) return
            let ok = false
            if (k.kind == "do" || k.kind == "event") ok = k.cnt >= k.b
            else if (m.vals.length > k.a && m.fresh) {
                const v = m.v(k.a)
                if (k.kind == "above") ok = v > k.b
                else if (k.kind == "below") ok = v < k.b
                else if (k.kind == "range") {
                    k.lo = Math.min(k.lo, v); k.hi = Math.max(k.hi, v)
                    ok = k.hi - k.lo >= k.b
                }
            }
            if (ok) { this.doneT = control.millis(); sfx.select(); leds.flash(leds.TICK, 600) }
        }
        key(k: number) {
            const v = practice.forMod(this.m)
            if (k == app.K_B) { this.leave(); app.pop(); sfx.back(); return }
            if (k == app.K_MENU) {
                const items = ["Skip this challenge", "Add practice module"]
                if (v && cat.evs(this.ci)) items.push("Send an event")
                app.menu("TRY IT", items, i => {
                    if (i == 0) { this.doneT = control.millis() }
                    else if (i == 1) { if (practice.add(this.ci)) app.toast("Practice module added") }
                    else {
                        const evs = cat.evs(this.ci).split(",")
                        app.menu("Send event", evs.map(s => s.substr(s.indexOf(":") + 1)), j => v.sendEvent(parseInt(evs[j])))
                    }
                })
                return
            }
            if (!this.m) {
                if (k == app.K_A) { if (practice.add(this.ci)) { app.toast("Practice module added"); sfx.select() } }
                return
            }
            const e = cat.get(this.ci)
            if (e.isOutput) { panels.key(e, this.m, k); return }
            if (v && (k == app.K_UP || k == app.K_DOWN)) v.nudge(k == app.K_UP ? 0.05 : -0.05)
            else if (v && k == app.K_A) { v.auto = !v.auto; app.toast(v.auto ? "Auto wave ON" : "Auto wave OFF") }
        }
        draw(t: Image) {
            const e = cat.get(this.ci)
            t.fill(15)
            ui.header(t, "TRY IT: " + e.name, Math.min(this.cur + 1, this.tasks.length) + "/" + this.tasks.length)
            const stripH = 27
            const y = ui.TOP, h = ui.bottom() - y - stripH
            const m = this.m
            if (!m) {
                const lines = ui.wrap("Plug in a " + e.name + " module. No module? Press A to use a PRACTICE one.", 24)
                for (let i = 0; i < lines.length; i++) ui.print(t, lines[i], 8, y + 14 + i * 11, 1)
            } else if (e.isOutput) panels.draw(t, e, m, 0, y, ui.W, h)
            else scenes.draw(t, e, m.vals, m, 0, y, ui.W, h)
            // challenge strip
            const sy = ui.bottom() - stripH
            const k = this.tasks[Math.min(this.cur, this.tasks.length - 1)]
            t.fillRect(0, sy, ui.W, stripH, this.doneT ? 11 : 9)
            const tc = this.doneT ? 1 : 5
            let lines = ui.wrap(k.text, 25)
            if (lines.length <= 2) for (let i = 0; i < lines.length; i++) ui.print(t, lines[i], 3, sy + 2 + i * 10, tc)
            else {
                lines = ui.wrap(k.text, 26)
                for (let i = 0; i < lines.length && i < 3; i++) ui.small(t, lines[i], 2, sy + 2 + i * 7, tc)
            }
            if (this.doneT) ui.tag(t, ui.W - 44, sy + 16, "DONE!", 10)
            else if (k.kind == "range" && k.hi > k.lo && m) ui.bar(t, ui.W - 40, sy + 23, 36, 3, (k.hi - k.lo) / k.b, 10, 14)
            else if ((k.kind == "event" || k.kind == "do") && k.b > 1) ui.small(t, k.cnt + "/" + k.b, ui.W - 22, sy + 21, 13)
            const v = practice.forMod(m)
            ui.footer(t, e.isOutput && m ? panels.keys(e) : v ? "U/D set  A auto  MENU more" : "MENU skip/practice  B back")
        }
    }

    // ---------------- MEASURE ----------------
    export class MeasureScr extends app.Scr {
        phase = 0
        sec: number
        target: number
        ins: string
        expl: string
        s: graph.Series
        axis = new graph.Axis()
        t0 = 0
        last = 0
        m: jd.Mod = null
        e: cat.Entry
        constructor(public l: number) {
            super()
            const p = les.text(l, 5).split("|")
            this.sec = parseInt(p[0]); this.target = parseFloat(p[1]); this.ins = p[2]; this.expl = p[3]
            this.e = cat.get(ciOf(l))
            this.s = new graph.Series(this.sec * 10 + 1, true)
        }
        tick() {
            if (!this.m || jd.mods.indexOf(this.m) < 0) this.m = jd.firstOf(this.e.i)
            if (this.phase != 1) return
            const now = control.millis()
            if (now - this.last >= 100) {
                this.last = now
                this.s.push(this.m && this.m.fresh ? this.m.v(0) : NaN)
            }
            if (now - this.t0 >= this.sec * 1000 || this.s.n >= this.s.cap) {
                this.phase = 2
                const st = graph.stats(this.s, 0, this.s.n)
                if (st.n && st.max - st.min >= this.target) { save.finish(this.l, 3); sfx.done() }
                else sfx.fail()
            }
        }
        key(k: number) {
            const v = practice.forMod(this.m)
            if (k == app.K_B) { app.pop(); sfx.back(); return }
            if (v && (k == app.K_UP || k == app.K_DOWN)) { v.nudge(k == app.K_UP ? 0.05 : -0.05); return }
            if (k == app.K_MENU) {
                app.menu("MEASURE", ["Add practice module", "Open full LOGGER"], i => {
                    if (i == 0) practice.add(this.e.i)
                    else if (this.m) logger.openWith(this.m)
                })
                return
            }
            if (k != app.K_A) return
            if (this.phase == 0 || this.phase == 2) {
                if (this.phase == 2 && save.stepDone(this.l, 3)) { app.pop(); return }
                if (!this.m) { app.toast("No module - MENU for practice"); sfx.denied(); return }
                this.s.clear()
                this.axis.reset()
                this.phase = 1
                this.t0 = control.millis()
                this.last = 0
                sfx.select()
            }
        }
        draw(t: Image) {
            const e = this.e
            t.fill(15)
            ui.header(t, "MEASURE: " + e.name, this.phase == 1 ? ui.secs(this.sec * 1000 - (control.millis() - this.t0)) : this.sec + "s")
            if (this.phase == 0) {
                const lines = ui.wrap(this.ins, 25)
                for (let i = 0; i < lines.length; i++) ui.print(t, lines[i], 4, 16 + i * 10, 1)
                ui.print(t, "Goal: change by " + ui.num(this.target, e.dec) + " " + e.unit, 4, 20 + lines.length * 10, 5)
                ui.small(t, this.m ? "Module ready." : "No module: MENU > practice", 4, 34 + lines.length * 10, this.m ? 10 : 4)
                ui.footer(t, "A start recording  B back")
                return
            }
            const st = graph.stats(this.s, 0, this.s.n)
            const gh = this.phase == 1 ? ui.bottom() - 36 : 30
            const r = this.axis.fit(st.n ? st.min : e.lo, st.n ? st.max : e.hi, e.lo, e.hi)
            graph.frame(t, 3, 15, ui.W - 6, gh, r[0], r[1], e.dec)
            graph.line(t, this.s, 0, this.phase == 1 ? this.s.cap : this.s.n, r[0], r[1], 3, 15, ui.W - 6, gh, 5)
            const y = 18 + gh
            ui.small(t, ui.fit("min " + ui.num(st.min, e.dec) + " max " + ui.num(st.max, e.dec) + " avg " + ui.num(st.avg, e.dec), 26), 3, y, 1)
            const range = st.max - st.min
            ui.small(t, ui.fit("range " + ui.num(range, e.dec) + " " + e.unit + " (goal " + ui.num(this.target, e.dec) + ")", 26), 3, y + 8, range >= this.target ? 10 : 4)
            if (this.phase == 1) { ui.footer(t, "recording... " + this.s.n + " samples"); return }
            const pass = st.n > 0 && range >= this.target
            const lines = ui.wrap(pass ? this.expl : "Not enough change yet. Try again and make the reading change more!", 26)
            for (let i = 0; i < lines.length && y + 17 + i * 7 < ui.bottom() - 6; i++) ui.small(t, lines[i], 2, y + 17 + i * 7, pass ? 5 : 1)
            ui.footer(t, pass ? "A finish  B back" : "A try again  B back")
        }
    }

    // ---------------- QUIZ ----------------
    export class QuizScr extends app.Scr {
        qs: string[][] = []
        order: number[][] = []
        q = 0
        sel = 0
        answered = -1
        score = 0
        over = false
        constructor(lines: string[], public pass: () => void) {
            super()
            for (const s of lines) {
                const p = s.split("|")
                this.qs.push(p)
                const o = [1, 2, 3]
                for (let i = 2; i > 0; i--) { const j = Math.randomRange(0, i); const tmp = o[i]; o[i] = o[j]; o[j] = tmp }
                this.order.push(o)
            }
        }
        get need() { return Math.max(1, Math.ceil(this.qs.length * 2 / 3)) }
        key(k: number) {
            if (k == app.K_B) { app.pop(); sfx.back(); return }
            if (this.over) {
                if (k == app.K_A) {
                    if (this.score >= this.need && this.pass) this.pass()
                    app.pop()
                }
                return
            }
            if (this.answered < 0) {
                if (k == app.K_UP || k == app.K_DOWN) { this.sel = (this.sel + (k == app.K_UP ? 2 : 1)) % 3; sfx.move() }
                else if (k == app.K_A) {
                    this.answered = this.sel
                    if (this.order[this.q][this.sel] == 1) { this.score++; sfx.select() } else sfx.fail()
                }
            } else if (k == app.K_A) {
                this.q++
                this.answered = -1
                this.sel = 0
                if (this.q >= this.qs.length) {
                    this.over = true
                    if (this.score >= this.need) sfx.done()
                }
            }
        }
        draw(t: Image) {
            t.fill(15)
            ui.header(t, "QUIZ", this.over ? "" : (this.q + 1) + "/" + this.qs.length)
            if (this.over) {
                const ok = this.score >= this.need
                ui.center(t, "You scored " + this.score + " / " + this.qs.length, 80, 34, 1)
                for (let i = 0; i < this.qs.length; i++) ui.star(t, 80 - (this.qs.length - 1) * 8 + i * 16, 56, i < this.score ? 5 : 14)
                ui.center(t, ok ? "PASSED! Well done." : "Need " + this.need + " to pass.", 80, 72, ok ? 10 : 4)
                ui.footer(t, ok ? "A finish" : "A close - try again later")
                return
            }
            const p = this.qs[this.q]
            const lines = ui.wrap(p[0], 25)
            for (let i = 0; i < lines.length; i++) ui.print(t, lines[i], 4, 16 + i * 10, 5)
            const y0 = 20 + lines.length * 10
            for (let i = 0; i < 3; i++) {
                const y = y0 + i * 16
                const right = this.order[this.q][i] == 1
                let fill = i == this.sel ? 9 : 14
                if (this.answered >= 0) fill = right ? 11 : i == this.answered ? 3 : 14
                ui.panel(t, 4, y, ui.W - 8, 14, fill, i == this.sel ? 5 : 14)
                ui.print(t, ui.fit(p[this.order[this.q][i]], 24), 8, y + 3, 1)
            }
            if (this.answered >= 0) ui.print(t, this.order[this.q][this.answered] == 1 ? "Correct!" : "Not quite...", 4, y0 + 50, this.order[this.q][this.answered] == 1 ? 10 : 2)
            ui.footer(t, this.answered < 0 ? "U/D choose  A answer" : "A next")
        }
    }
}
