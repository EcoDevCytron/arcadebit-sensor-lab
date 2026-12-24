// Generates catdata.ts (console data) and docs/MANUAL.md from
// content/modules.js + tools/services.json.   Usage: node tools/gen.js
const fs = require("fs"), path = require("path")
const ROOT = path.join(__dirname, "..")
const C = require("../content/modules.js")
const S = require("./services.json")

// short descriptions for services that are not classroom modules
const SYS = {
    "arcade-gamepad": "Arcade-style gamepad buttons (A, B, D-pad).",
    "arcade-screen": "A colour pixel screen driven by MakeCode Arcade.",
    "arcade-sound": "Streams Arcade game sound to a speaker module.",
    "azure-iot-hub-health": "Health of a connection to Microsoft Azure IoT Hub.",
    "barcode-reader": "Reads barcodes and QR codes and reports the text.",
    "bit-radio": "Bridges Jacdac to the micro:bit radio.",
    "bootloader": "Lets a module receive new firmware (updates).",
    "bridge": "Joins two Jacdac buses together.",
    "capacitive-button": "Calibration helper for touch buttons.",
    "cloud-adapter": "Sends data to and from a cloud service.",
    "cloud-configuration": "Settings for a cloud connection.",
    "codal-message-bus": "Forwards micro:bit (CODAL) events over Jacdac.",
    "control": "Every module has it: announces services, identify, reset.",
    "cursor-character-screen": "A text screen with a cursor (LCD/OLED).",
    "dashboard": "A device that shows a dashboard of other modules.",
    "device-script-condition": "Signal used by DeviceScript programs.",
    "device-script-manager": "Runs DeviceScript programs on a module.",
    "devs-dbg": "Debugger for DeviceScript programs.",
    "dmx": "Sends DMX512 commands to stage lights.",
    "gpio": "General-purpose pins: reads and sets digital/analog pins.",
    "hid-adapter": "Maps Jacdac buttons to computer keyboard/mouse.",
    "hid-joystick": "Acts as a joystick for a computer (USB HID).",
    "hid-keyboard": "Acts as a keyboard for a computer (USB HID).",
    "hid-mouse": "Acts as a mouse for a computer (USB HID).",
    "i2c": "Talks to I2C chips through a module.",
    "indexed-screen": "A palette (indexed colour) pixel screen.",
    "infrastructure": "Marks a device that is part of the bus itself (hub, bridge).",
    "iot-hub": "Sends messages to an IoT hub.",
    "keyboard": "Acts as a keyboard for a computer.",
    "keyboard-client": "Reports keys pressed on a computer keyboard.",
    "led-strip": "Runs light programs on long LED strips.",
    "logger": "Sends debug messages from modules.",
    "microphone": "Records raw sound samples.",
    "midi-output": "Sends MIDI music messages to instruments.",
    "model-runner": "Runs a machine-learning model and reports its outputs.",
    "mouse": "Acts as a mouse for a computer.",
    "pccontroller": "Asks a computer to open web pages or apps.",
    "pcmonitor": "Measures a computer monitor.",
    "power-supply": "A power supply that can be switched and set.",
    "pressure-button": "Pressure threshold settings for buttons.",
    "proto-test": "Used to test the Jacdac protocol itself.",
    "proxy": "A brain running in proxy (dongle) mode.",
    "rng": "Makes truly random numbers from physical noise.",
    "role-manager": "Remembers which module plays which role in a program.",
    "ros": "Bridges to the Robot Operating System (ROS).",
    "rover": "Position and speed of a robot rover.",
    "sat-nav": "Satellite navigation (GPS): latitude, longitude, altitude.",
    "sensor-aggregator": "Collects samples from several sensors together.",
    "serial": "A serial (UART) port over Jacdac.",
    "settings": "Stores settings on a module.",
    "sound-recorder-with-playback": "Records a short sound and plays it back.",
    "sound-spectrum": "Splits sound into frequency bands (like a music visualiser).",
    "switch-button": "An on/off switch.",
    "tcp": "Network (TCP) connections.",
    "timeseries-aggregator": "Collects time-series data for upload.",
    "unique-brain": "Marks the one main brain on the bus.",
    "usb-bridge": "Connects the bus to a computer over USB.",
    "verified-telemetry": "Checks sensor data is genuine and healthy.",
    "wifi": "Wi-Fi connection: network scanning and signal strength.",
    "wssk": "Secure connection to a cloud server.",
}
const PACK_FIX = { "analog-button": "u0.16", "switch-button": "u8" }

function esc(s) { return JSON.stringify(s) }
function ascii(s, where) {
    if (/[^\x20-\x7e\n]/.test(s)) throw new Error("non-ascii text in " + where + ": " + s)
    return s
}
function numOk(fmt) { return /^(r: )?([iuf]\d+(\.\d+)?)( [iuf]\d+(\.\d+)?)*$/.test(fmt) }

// ---- build the entry list ----
const seen = {}
const entries = []
const lessonKeys = Object.keys(C.modules)
for (const sv of S) {
    if (seen[sv.id]) continue
    const m = C.modules[sv.dir]
    const rd = sv.regs.find(r => r.code == 0x101)
    let fmt = rd ? (rd.pack || PACK_FIX[sv.dir] || "") : ""
    let kind = "Y"
    if (m) kind = m.out ? "O" : (m.fields && m.fields.length > 1 ? "M" : "S")
    else if (rd && numOk(fmt) && !SYS[sv.dir]) kind = fmt.split(" ").length > 1 ? "M" : "S"
    const dup = S.filter(x => x.id == sv.id && x.dir != sv.dir).map(x => x.dir)
    seen[sv.id] = 1
    const e = {
        id: sv.id, key: sv.dir, sv,
        name: m ? m.name : sv.dir.replace(/-/g, " ").replace(/^./, c => c.toUpperCase()),
        kind, group: m ? m.group : 11, fmt: (m && m.out) ? "" : fmt,
        unit: m && m.unit !== undefined ? m.unit : (rd ? rd.unit.replace("ratio", "") : ""),
        mul: m && m.mul !== undefined ? m.mul : 1,
        dec: m && m.dec !== undefined ? m.dec : 2,
        lo: m && m.lo !== undefined ? m.lo : 0,
        hi: m && m.hi !== undefined ? m.hi : 0,
        scene: m ? m.scene : (kind == "S" || kind == "M" ? "gauge" : ""),
        les: m ? lessonKeys.indexOf(sv.dir) : -1,
        fields: m && m.fields ? m.fields : [],
        desc: ascii(m ? m.what : (SYS[sv.dir] || sv.desc || "A Jacdac service.").replace(/MakeCode support for Jacdac /, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"), sv.dir),
        dup,
    }
    // the manual and the library show events of every service
    e.events = (m && m.events) ? Object.keys(m.events).map(k => k + ":" + m.events[k])
        : sv.events.map(x => x.code + ":" + x.name.replace(/([a-z])([A-Z])/g, "$1 $2"))
    if (e.desc.length > 300) e.desc = e.desc.slice(0, 297).replace(/\s+\S*$/, "") + "..."
    entries.push(e)
}
for (const k of lessonKeys) if (!entries.find(e => e.key == k)) throw new Error("no service for lesson " + k)
entries.sort((a, b) => a.group - b.group || a.name.localeCompare(b.name))

// ---- catdata.ts: every string in one byte-pair-encoded blob ----
// string ids: catalog entry i field f (0 raw,1 desc,2 evs,3 regs,4 cmds) = i*5+f
//             lesson l field f (0..7) = L0 + l*8+f,  basics b field f (0..3) = B0 + b*4+f
const strs = []
entries.forEach(e => {
    strs.push([e.id, e.key, e.name, e.kind, e.group, e.fmt, e.unit, e.mul, e.dec, e.lo, e.hi, e.scene, e.les, e.fields.join(",")].join("|"))
    strs.push(e.les >= 0 ? "" : e.desc)   // lesson modules use les.text(l, 0)
    strs.push(e.events.join(","))
    strs.push(e.kind == "Y" ? "" : e.sv.regs.map(r => r.name + " 0x" + r.code.toString(16) + (r.pack ? " " + r.pack : "")).join(";"))
    strs.push(e.kind == "Y" ? "" : e.sv.cmds.map(r => r.name + " 0x" + r.code.toString(16) + (r.pack ? " " + r.pack : "")).join(";"))
})
const L0 = strs.length
lessonKeys.forEach(k => {
    const m = C.modules[k]
    for (const p of [m.what, m.how, m.uses, m.fact, (m.tasks || []).join("\n"), m.measure || "", (m.quiz || []).join("\n"), k]) strs.push(ascii(p, k))
})
const B0 = strs.length
C.basics.forEach(b => { for (const p of [b.title, b.pages.join("\n"), b.quiz.join("\n"), b.live || ""]) strs.push(ascii(p, b.title)) })
const S0 = strs.length
const SC = require("../content/scenes.js").scenes
const sceneNames = Object.keys(SC)
for (const k of sceneNames) strs.push(ascii(SC[k].trim().split("\n").map(l => l.trim()).filter(l => l).join("\n"), "scene " + k))
for (const e of entries) if (e.scene && sceneNames.indexOf(e.scene) < 0) console.log("missing scene " + e.scene + " for " + e.key)
// byte pair encoding: codes 1-9, 11-31, 127-255 stand for a pair of codes
let seqs = strs.map(x => Array.from(Buffer.from(x, "latin1")))
const codes = []
for (let c = 1; c < 256; c++) if (c != 10 && (c < 32 || c > 126)) codes.push(c)
const pairTab = Buffer.alloc(512)
for (const code of codes) {
    const cnt = new Map()
    for (const q of seqs) for (let i = 0; i + 1 < q.length; i++) { const k = q[i] * 256 + q[i + 1]; cnt.set(k, (cnt.get(k) || 0) + 1) }
    let best = 0, bk = -1
    for (const [k, v] of cnt) if (v > best) { best = v; bk = k }
    if (best < 4) break
    const a = bk >> 8, b = bk & 255
    pairTab[code * 2] = a; pairTab[code * 2 + 1] = b
    seqs = seqs.map(q => { const o = []; for (let i = 0; i < q.length; i++) { if (i + 1 < q.length && q[i] == a && q[i + 1] == b) { o.push(code); i++ } else o.push(q[i]) } return o })
}
const data = Buffer.from([].concat(...seqs))
const offs = Buffer.alloc((seqs.length + 1) * 2)
let o = 0
seqs.forEach((q, i) => { offs.writeUInt16LE(o, i * 2); o += q.length })
if (o > 65535) throw new Error("text blob too big for 16-bit offsets")
offs.writeUInt16LE(o, seqs.length * 2)
// check: decode everything again
function dec(i) { const out = []; const ex = c => { if (pairTab[c * 2]) { ex(pairTab[c * 2]); ex(pairTab[c * 2 + 1]) } else out.push(c) }; for (let k = offs.readUInt16LE(i * 2); k < offs.readUInt16LE(i * 2 + 2); k++) ex(data[k]); return Buffer.from(out).toString("latin1") }
strs.forEach((x, i) => { if (dec(i) != x) throw new Error("BPE round trip failed at " + i) })
const L = []
L.push("// GENERATED by tools/gen.js from content/modules.js and the Jacdac service")
L.push("// specifications (pxt-jacdac v1.9.42). Do not edit by hand.")
L.push("// All text is one byte-pair-encoded blob (" + data.length + " bytes for " + strs.join("").length + " characters).")
L.push("namespace cat {")
L.push("    export const COUNT = " + entries.length)
L.push("    export const GROUPS = " + esc(C.groups.join("|")))
const idhex = entries.map(e => { const b = Buffer.alloc(4); b.writeUInt32LE(e.id >>> 0); return b.toString("hex") }).join("")
L.push("    export const IDS = hex`" + idhex + "`")
L.push("    export const PAIRS = hex`" + pairTab.toString("hex") + "`")
L.push("    export const OFFS = hex`" + offs.toString("hex") + "`")
L.push("    export const TEXT = hex`" + data.toString("hex") + "`")
L.push("    export const L0 = " + L0)
L.push("    export const B0 = " + B0)
L.push("    export const S0 = " + S0)
L.push("    export const SCENES = " + esc(sceneNames.join("|")))
L.push("}")
L.push("namespace les {")
L.push("    export const COUNT = " + lessonKeys.length)
L.push("    export const BCOUNT = " + C.basics.length)
L.push("}")
fs.writeFileSync(path.join(ROOT, "catdata.ts"), L.join("\n") + "\n")
console.log("text " + strs.join("").length + " chars -> " + data.length + " bytes + " + offs.length + " offsets")

// ---- MANUAL.md ----
const M = []
const kindName = { S: "Sensor", M: "Sensor (several values)", O: "Output", Y: "System / advanced" }
M.push(fs.readFileSync(path.join(ROOT, "content", "manual_intro.md"), "utf8").trim())
M.push("")
M.push("## Part 2 - Jacdac basics course")
M.push("")
C.basics.forEach((b, i) => {
    M.push("### " + (i + 1) + ". " + b.title)
    M.push("")
    for (const p of b.pages) M.push("- " + p)
    M.push("")
    M.push("**Check-up questions** (answer in bold):")
    M.push("")
    for (const q of b.quiz) { const [qq, a, w1, w2] = q.split("|"); M.push("- " + qq + " - **" + a + "** / " + w1 + " / " + w2) }
    M.push("")
})
M.push("## Part 3 - Module lessons")
M.push("")
M.push("Every module lesson has the same five steps. A step unlocks when the one before it is finished.")
M.push("")
M.push("| Step | What the student does | How it is checked |")
M.push("|---|---|---|")
M.push("| 1 MEET IT | Reads what the module is and where it is used, next to a live picture | Reach the last page |")
M.push("| 2 TRY IT | Does short hands-on challenges with the real (or practice) module | Checked automatically from the readings or events |")
M.push("| 3 HOW IT WORKS | Learns the science inside, a fun fact, and what Jacdac sends | Reach the last page |")
M.push("| 4 MEASURE | Records a short data log, then reads min, max, average and range | The recording must reach the target range |")
M.push("| 5 QUIZ | Three multiple-choice questions | At least 2 of 3 correct |")
M.push("")
M.push("Output modules (lights, buzzers, motors...) have no MEASURE step: their TRY IT challenges are done on the control panel.")
M.push("")
C.groups.forEach((g, gi) => {
    const ks = lessonKeys.filter(k => C.modules[k].group == gi)
    if (!ks.length) return
    M.push("### " + g)
    M.push("")
    for (const k of ks) {
        const m = C.modules[k], e = entries.find(x => x.key == k)
        M.push("#### " + m.name)
        M.push("")
        M.push("*Jacdac service `" + k + "` (0x" + (e.id >>> 0).toString(16) + ")" + (m.out ? ", output" : ", reading in **" + (m.unit || "no unit") + "**" + (m.fields ? " (" + m.fields.join(", ") + ")" : "")) + "*")
        M.push("")
        M.push("**What it is.** " + m.what)
        M.push("")
        M.push("**How it works.** " + m.how)
        M.push("")
        M.push("**Used for.** " + m.uses)
        M.push("")
        M.push("**Fun fact.** " + m.fact)
        M.push("")
        M.push("**TRY IT challenges**")
        M.push("")
        for (const t of m.tasks) M.push("1. " + t.split("|")[1])
        M.push("")
        if (m.measure) {
            const [sec, rng, ins, expl] = m.measure.split("|")
            M.push("**MEASURE (" + sec + " s, needs a range of " + rng + " " + (m.unit || "") + ").** " + ins + " *What it shows:* " + expl)
            M.push("")
        }
        M.push("**QUIZ** (answer in bold): ")
        M.push("")
        for (const q of m.quiz) { const [qq, a, w1, w2] = q.split("|"); M.push("- " + qq + " - **" + a + "** / " + w1 + " / " + w2) }
        M.push("")
    }
})
M.push("## Part 4 - Every Jacdac service")
M.push("")
M.push("The LIBRARY on the console lists all " + entries.length + " service types from the Jacdac specification. Modules marked *System / advanced* are used by Jacdac itself or by advanced projects; the lab still recognises them and shows their raw data.")
M.push("")
M.push("| Service | ID | Kind | Reading | Events | Description |")
M.push("|---|---|---|---|---|---|")
for (const e of entries) {
    M.push("| " + e.name + (e.dup.length ? " (also " + e.dup.join(", ") + ")" : "") + " | 0x" + (e.id >>> 0).toString(16) + " | " + kindName[e.kind] + " | " + (e.fmt ? "`" + e.fmt + "`" + (e.unit ? " " + e.unit : "") : "-") + " | " + (e.events.map(x => x.split(":")[1]).join(", ") || "-") + " | " + e.desc.replace(/\|/g, "/").replace(/\n/g, " ") + " |")
}
M.push("")
fs.writeFileSync(path.join(ROOT, "docs", "MANUAL.md"), M.join("\n"))
console.log(entries.length + " services, " + lessonKeys.length + " lessons, catdata.ts " + fs.statSync(path.join(ROOT, "catdata.ts")).size + " bytes")
