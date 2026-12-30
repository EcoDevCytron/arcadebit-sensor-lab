// Logic tests for SENSOR:LAB content and generated data.  node tests/logic_test.js
// Checks what the simulator can't check quickly:
//  - the byte-pair-encoded text blob in catdata.ts decodes back to the source text
//  - every scene script parses (known ops, argument counts, variables, colours)
//  - every lesson: scene exists, tasks/measure/quiz lines are well formed,
//    event codes exist in the Jacdac spec, "do" tags are really emitted by the code
const fs = require("fs")
const path = require("path")
const ROOT = path.join(__dirname, "..")
const C = require(path.join(ROOT, "content/modules.js"))
const SC = require(path.join(ROOT, "content/scenes.js")).scenes
const SV = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/services.json"), "utf8"))

let pass = 0, fail = 0
function check(ok, what) { if (ok) pass++; else { fail++; console.log("FAIL: " + what) } }

// ---------- 1. decode catdata.ts exactly like cat.str() ----------
const cd = fs.readFileSync(path.join(ROOT, "catdata.ts"), "utf8")
const hexOf = n => Buffer.from(cd.match(new RegExp("export const " + n + " = hex`([0-9a-f]*)`"))[1], "hex")
const numOf = n => +cd.match(new RegExp("export const " + n + " = (\\d+)"))[1]
const strOf = n => JSON.parse(cd.match(new RegExp("export const " + n + " = (\"[^\\n]*\")"))[1])
const PAIRS = hexOf("PAIRS"), OFFS = hexOf("OFFS"), TEXT = hexOf("TEXT")
function expand(c, out) { const a = PAIRS[c * 2]; if (!a) { out.push(c); return } expand(a, out); expand(PAIRS[c * 2 + 1], out) }
function str(id) {
    const s = OFFS.readUInt16LE(id * 2), e = OFFS.readUInt16LE(id * 2 + 2), out = []
    for (let k = s; k < e; k++) expand(TEXT[k], out)
    return Buffer.from(out).toString()
}
const COUNT = numOf("COUNT"), L0 = numOf("L0"), B0 = numOf("B0"), S0 = numOf("S0")
const SCENES = strOf("SCENES").split("|")
const nStr = OFFS.length / 2 - 1
check(nStr == S0 + SCENES.length, "string count " + nStr + " = S0 + scenes " + (S0 + SCENES.length))
for (let i = 0; i < COUNT; i++) check(str(i * 5).split("|").length == 14, "catalog raw entry " + i + " has 14 fields")
C.basics.forEach((b, i) => {
    check(str(B0 + i * 4) == b.title, "basics title " + i)
    check(str(B0 + i * 4 + 1) == b.pages.join("\n"), "basics pages " + i)
})
SCENES.forEach((n, i) => {
    const src = SC[n].trim().split("\n").map(l => l.trim()).filter(l => l).join("\n")
    check(str(S0 + i) == src, "scene text round trip: " + n)
})
// every authored module appears in the catalog with its lesson
const byKey = {}
for (let i = 0; i < COUNT; i++) { const f = str(i * 5).split("|"); byKey[f[1]] = f }
for (const k in C.modules) {
    const f = byKey[k]
    check(!!f, "module " + k + " is in the catalog")
    if (f) {
        const l = +f[12]
        check(l >= 0, k + " has a lesson index")
        check(str(L0 + l * 8).length > 0, k + " lesson text present")
    }
}

// ---------- 2. scene scripts ----------
const VARS = "fghFGHascrpuvw"
const NARGS = { R: 4, O: 4, C: 3, Q: 3, L: 4, T: 6, N: 6, X: 6, D: 6, K: 2, Y: 2, U: 2, M: 3, G: 3 }
function exprOk(s) {
    // same grammar as scenes.ts pexpr(): optional B or M, then chunks of
    // [sign][digits][variable] - a chunk with a variable is a term (digits = coefficient)
    let i = 0
    if (s[0] == "B" || s[0] == "M") i = 1
    let chunks = i
    while (i < s.length) {
        const start = i
        if (s[i] == "+" || s[i] == "-") i++
        else if (chunks) return false
        while (i < s.length && /[0-9.]/.test(s[i])) i++
        if (i < s.length && /[a-zA-Z]/.test(s[i])) { if (VARS.indexOf(s[i]) < 0) return false; i++ }
        if (i == start || (i == start + 1 && /[+-]/.test(s[start]))) return false
        chunks++
    }
    return chunks > 0
}
function colOk(s) { return s.split("/").every(c => /^\d+$/.test(c) && +c <= 15) }
for (const n in SC) {
    for (const line of SC[n].trim().split("\n").map(l => l.trim()).filter(l => l)) {
        const tk = line.split(" ")
        let k = 0
        while (tk[k] && tk[k][0] == "?") {
            check(/^\?([GHA]?\d+-\d+|b\d+|e\d+|k\d+)$/.test(tk[k]), n + ": condition " + tk[k])
            k++
        }
        const op = tk[k++]
        if (op == "!") {
            check(colOk(tk[k]), n + ": status colours " + line)
            const bands = tk[k].split("/").length, texts = tk.slice(k + 1).join(" ").split("/").length
            check(bands == texts || bands == 1, n + ": status colours and texts match: " + line)
            continue
        }
        if (op != "M" && op != "G") check(colOk(tk[k++]), n + ": colour in " + line)
        if (op == "S" || op == "P") {
            check(exprOk(tk[k]) && exprOk(tk[k + 1]) && tk.length > k + 2, n + ": text op " + line)
            continue
        }
        check(op in NARGS, n + ": known op " + op)
        const args = tk.slice(k)
        check(args.length == NARGS[op], n + ": " + op + " takes " + NARGS[op] + " args: " + line)
        for (const a of args) check(exprOk(a), n + ": expression '" + a + "' in " + line)
    }
}

// ---------- 3. lessons ----------
const srcAll = fs.readdirSync(ROOT).filter(f => f.endsWith(".ts")).map(f => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n")
const didTags = new Set()
for (const line of srcAll.split("\n")) if (/did\(/.test(line)) for (const q of line.match(/"([a-z]+)"/g) || []) didTags.add(q.slice(1, -1))
// output panels: the scenes panels.ts draws itself
const PANELS = Array.from(new Set((fs.readFileSync(path.join(ROOT, "panels.ts"), "utf8").match(/sc == "[a-z0-9]+"/g) || []).map(x => x.slice(7, -1))))
const svcByKey = {}
for (const s of SV) svcByKey[s.dir] = s

for (const k in C.modules) {
    const m = C.modules[k]
    const isOut = PANELS.indexOf(m.scene) >= 0
    check(isOut || SC[m.scene], k + ": scene '" + m.scene + "' exists")
    for (const f of ["what", "how", "uses", "fact"]) check(typeof m[f] == "string" && m[f].length > 10, k + ": has " + f)
    if (!isOut) check(m.lo < m.hi, k + ": lo < hi")
    check(Array.isArray(m.tasks) && m.tasks.length >= 1, k + ": has a TRY IT task")
    for (const t of m.tasks || []) {
        const bar = t.indexOf("|"), p = t.substr(0, bar).split(" "), text = t.substr(bar + 1)
        check(bar > 0 && text.length > 2, k + ": task has text: " + t)
        if (p[0] == "do") {
            check(p.length == 3 && +p[2] >= 1, k + ": do task format: " + t)
            check(didTags.has(p[1]), k + ": do tag '" + p[1] + "' is emitted by lab.did somewhere")
        } else if (p[0] == "event") {
            check(p.length == 3 && +p[2] >= 1, k + ": event task format: " + t)
            const s = svcByKey[k]
            const code = +p[1]
            check(!s || (s.events || []).some(e => e.code == code), k + ": event code " + code + " exists in the spec")
        } else {
            check(["above", "below", "range"].indexOf(p[0]) >= 0, k + ": task kind " + p[0])
            check(p.length == 3 && !isNaN(+p[1]) && !isNaN(+p[2]), k + ": task numbers: " + t)
            if (p[0] == "above") check(+p[2] < m.hi, k + ": 'above' target is reachable: " + t)
            if (p[0] == "below") check(+p[2] > m.lo, k + ": 'below' target is reachable: " + t)
            if (p[0] == "range") check(+p[2] <= m.hi - m.lo, k + ": 'range' target is reachable: " + t)
        }
        // the challenge strip shows 3 small lines of 26 characters
        check(wrap(text, 26).length <= 3, k + ": task text fits the strip: " + text)
    }
    if (!isOut) {
        const p = (m.measure || "").split("|")
        check(p.length == 4 && +p[0] > 0 && +p[1] > 0, k + ": measure line format")
        check(+p[1] <= m.hi - m.lo, k + ": measure target reachable")
        check(+p[0] * 10 <= 600, k + ": measure fits the 60 s buffer")
    }
    check(Array.isArray(m.quiz) && m.quiz.length >= 2, k + ": has a quiz")
    for (const q of m.quiz || []) check(q.split("|").length == 4, k + ": quiz line has question + 3 answers: " + q)
}
C.basics.forEach((b, i) => {
    check(b.pages.length >= 2, "basics " + i + " has pages")
    for (const q of b.quiz) check(q.split("|").length == 4, "basics " + i + " quiz line: " + q)
})

function wrap(s, n) {
    const L = []; let l = ""
    for (const w of s.split(" ")) { if ((l ? l + " " + w : w).length > n) { L.push(l); l = w } else l = l ? l + " " + w : w }
    L.push(l); return L
}

// ---------- 4. the module list for ages 8-16 (version 1.1) ----------
const KEEP = ["light-level", "reflected-light", "color", "temperature", "humidity", "soil-moisture", "sound-level",
    "distance", "motion", "accelerometer", "compass", "magnetic-field-level", "button", "potentiometer", "rotary-encoder",
    "heart-rate", "led", "traffic-light", "buzzer", "servo", "motor"]
check(Object.keys(C.modules).join() == KEEP.join(), "lesson modules are exactly the kept list: " + Object.keys(C.modules).join())
check(COUNT <= 40, "catalogue is small: " + COUNT + " entries")
for (const k in byKey) {
    const kind = byKey[k][3]
    check(C.modules[k] || kind == "Y", k + ": a catalogue entry is a lesson module or a system service")
}
for (const k in C.modules) {
    const m = C.modules[k]
    check(PANELS.indexOf(m.scene) >= 0 || SCENES.indexOf(m.scene) >= 0, k + ": its scene is drawn (scene script or panel)")
}
for (const n of SCENES) check(Object.keys(C.modules).some(k => C.modules[k].scene == n), "scene " + n + " is used by a module")
check(PANELS.every(p => Object.keys(C.modules).some(k => C.modules[k].scene == p)), "every panel in panels.ts belongs to a module: " + PANELS.join())
// code for removed modules is gone too
const removed = ["real-time-clock", "matrix-keypad", "multitouch", "gamepad", "planar-position", "gyroscope", "magnetometer",
    "dot-matrix", "seven-segment-display", "character-screen", "braille-display", "speech-synthesis", "led-single", "analog-button"]
for (const k of removed) check(srcAll.indexOf('"' + k + '"') < 0, "no code left for removed module " + k)
check(GROUPS_OK(), "every group has a module or is the system group")
function GROUPS_OK() {
    const g = C.groups
    for (let i = 0; i < g.length - 1; i++) if (!Object.keys(C.modules).some(k => C.modules[k].group == i)) return false
    return true
}

console.log(pass + " passed, " + fail + " failed")
process.exit(fail ? 1 : 0)
