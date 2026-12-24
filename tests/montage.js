// node tests/montage.js out.png cols img1.png img2.png ...  (crops the 2x game screen out of each)
// NOLABEL=1 leaves out the file names under the pictures
const puppeteer = require("puppeteer"), fs = require("fs"), path = require("path")
;(async () => {
    const [out, colsS, ...imgs] = process.argv.slice(2)
    const cols = +colsS
    const cells = imgs.map(f => `<div style="display:inline-block;margin:2px;font:12px sans-serif;color:#fff"><div style="width:320px;height:240px;background:url(data:image/png;base64,${fs.readFileSync(f).toString("base64")}) -90px -18px"></div>${process.env.NOLABEL ? "" : path.basename(f, ".png")}</div>`)
    const b = await puppeteer.launch({ headless: true, executablePath: process.env.BROWSER || undefined })
    const p = await b.newPage()
    await p.setViewport({ width: cols * 324 + 4, height: 100 })
    await p.setContent(`<body style="margin:0;background:#333;width:${cols * 324 + 4}px">${cells.join("")}</body>`)
    await p.screenshot({ path: out, fullPage: true })
    await b.close()
})()
