// Reads every <service>/constants.ts in a pxt-jacdac checkout and writes tools/services.json:
// service id, description, registers (code, pack format, unit, doc), events and commands.
// Usage: node tools/extract_services.js ../_research/pxt-jacdac
const fs = require("fs"), path = require("path")
const root = process.argv[2]
const out = []
function blocks(src, suffix) {
    const m = src.match(new RegExp("export const enum \\w+" + suffix + " \\{([\\s\\S]*?)\\n    \\}"))
    if (!m) return []
    const items = [], re = /(?:\/\*\*([\s\S]*?)\*\/\s*)?(\w+) = (0x[0-9a-f]+|\d+),/g
    let r
    while ((r = re.exec(m[1]))) {
        const doc = (r[1] || "").replace(/\s*\*\s?/g, " ").replace(/```[\s\S]*?```/g, "").replace(/\s+/g, " ").trim()
        items.push({ name: r[2], code: parseInt(r[3]), doc })
    }
    return items
}
function packs(src, suffix) {
    const m = src.match(new RegExp("export namespace \\w+" + suffix + "Pack \\{([\\s\\S]*?)\\n    \\}"))
    const o = {}
    if (!m) return o
    const re = /export const (\w+) = "([^"]*)"/g
    let r
    while ((r = re.exec(m[1]))) o[r[1]] = r[2]
    return o
}
for (const d of fs.readdirSync(root).sort()) {
    const c = path.join(root, d, "constants.ts")
    if (!fs.existsSync(c)) continue
    const src = fs.readFileSync(c, "utf8")
    const m = src.match(/export const SRV_(\w+) = (0x[0-9a-f]+)/)
    if (!m) continue
    let desc = ""
    try { desc = JSON.parse(fs.readFileSync(path.join(root, d, "pxt.json"), "utf8")).description || "" } catch (e) { }
    const rp = packs(src, "Reg"), cp = packs(src, "Cmd"), ep = packs(src, "Event")
    const regs = blocks(src, "Reg").map(r => {
        const k = r.doc.match(/^(Read-only|Read-write|Constant|Write-only)\s*(.*?)\s*(?:[iuf]\d+(?:\.\d+)?|bytes|string|bool|uint\d+_t|int\d+_t|[A-Z]\w+)?\s*\(/)
        const unit = r.doc.match(/^(?:Read-only|Read-write|Constant|Write-only)\s+(°C|°|%|%RH|lux|mm|m|m\/s|hPa|ppm|ppb|kg|bpm|pH|uS\/cm|V|A|mA|mWh|ms|s|us|dB|g|rpm|ratio|cm|°\/s|kPa|W|Hz|uT|nm|K)\b/)
        return { name: r.name, code: r.code, pack: rp[r.name] || "", access: k ? k[1] : "", unit: unit ? unit[1] : "", doc: r.doc.replace(/^[^.]*\(\w+\)\.\s*/, "").slice(0, 200) }
    })
    const events = blocks(src, "Event").map(e => ({ name: e.name, code: e.code, pack: ep[e.name] || "", doc: e.doc.replace(/^Argument:[^.]*\.\s*/, "").slice(0, 160) }))
    const cmds = blocks(src, "Cmd").map(e => ({ name: e.name, code: e.code, pack: cp[e.name] || "", doc: e.doc.replace(/^Argument:[^.]*\.\s*/, "").slice(0, 160) }))
    out.push({ dir: d, srv: m[1], id: parseInt(m[2]), desc, regs, events, cmds })
}
fs.writeFileSync(path.join(__dirname, "services.json"), JSON.stringify(out, null, 1))
console.log(out.length + " services")
