// SIMULATOR ONLY: load test for EXPLORE and PRACTICE (tests/steps_perf.json).
// Adds 8 practice sensors, then stays in the EXPLORE list, one module's
// screen (SCENE, then GRAPH) and the PRACTICE list for a few seconds each.
// For each phase it prints the Jacdac traffic the console has to handle
// (sensor readings and all packets per second) and the frame timing, then
// PERF PASS or PERF FAIL. The packet counts do not depend on how fast the
// PC is, so they show the load the micro:bit would carry on hardware.
// "sent/s" counts the readings the practice modules really send (practice.sent);
// "readings/s" counts reading packets seen on the bus, which the simulator can
// inflate (it echoes some packets back), so the limits use sent/s.
namespace perftest {
    let readings = 0
    let packets = 0
    let frames = 0
    let maxGap = 0
    let lastFrame = 0
    let sent0 = 0
    const KEYS = ["light-level", "temperature", "sound-level", "distance", "accelerometer", "compass", "soil-moisture", "heart-rate"]

    function reset() { sent0 = practice.sent; readings = 0; packets = 0; frames = 0; maxGap = 0; lastFrame = control.millis() }
    // returns readings sent per second
    function report(name: string, ms: number): number {
        const rps = Math.round((practice.sent - sent0) * 1000 / ms)
        console.log("PERF " + name + ": sent/s " + rps + ", readings/s " + Math.round(readings * 1000 / ms) + ", packets/s " + Math.round(packets * 1000 / ms) +
            ", frames/s " + Math.round(frames * 1000 / ms) + ", longest frame gap " + maxGap + " ms")
        return rps
    }
    function measure(name: string, ms: number): number {
        pause(1500)            // let streaming settle after the screen change
        reset()
        pause(ms)
        return report(name, ms)
    }

    control.runInParallel(() => {
        pause(2500)
        jacdac.bus.on(jacdac.PACKET_PROCESS, (pkt: jacdac.JDPacket) => {
            packets++
            if (pkt.isReport && pkt.serviceCommand == 0x1101) readings++
        })
        app.onFrame(() => {
            const now = control.millis()
            if (lastFrame) maxGap = Math.max(maxGap, now - lastFrame)
            lastFrame = now
            frames++
        })
        let added = 0
        for (const k of KEYS) {
            const ci = cat.byKey(k)
            if (ci >= 0 && practice.add(ci)) added++
        }
        console.log("PERF practice modules added: " + added)
        pause(1000)
        // nothing on screen that shows readings: the home screen
        const idle = measure("home (8 practice modules on)", 4000)
        app.push(new explore.ListScr())
        const list = measure("EXPLORE list", 5000)
        let m: jd.Mod = null
        for (const x of jd.mods) if (x.readable && x.e.key == "light-level") m = x
        if (!m) { console.log("PERF FAIL: no light module"); return }
        const scr = new explore.ModScr(m)
        app.push(scr)
        const scene = measure("EXPLORE module SCENE", 5000)
        scr.tab = 1
        const graphR = measure("EXPLORE module GRAPH", 5000)
        app.pop()
        app.pop()
        app.push(new pract.PickScr())
        const pick = measure("PRACTICE list", 4000)
        const shown = jd.visible().length
        console.log("PERF modules visible in EXPLORE: " + shown)
        // limits: what the screens need, not what the modules can send
        //  home / PRACTICE list show no readings; EXPLORE list: 2 per second per row;
        //  module screen: 10 per second for that module
        let ok = shown >= added
        if (idle > 3) { ok = false; console.log("PERF over limit: home") }
        if (list > 2 * 8 + 4) { ok = false; console.log("PERF over limit: list") }
        if (scene > 14 || graphR > 14) { ok = false; console.log("PERF over limit: module screen") }
        if (pick > 3) { ok = false; console.log("PERF over limit: practice list") }
        console.log(ok ? "PERF PASS" : "PERF FAIL")
    })
}
