// ============================================================
//  SENSOR:LAB - short interface sounds (can be switched off)
// ============================================================

namespace sfx {
    export let on = true
    function fx(wave: WaveShape, f0: number, f1: number, vol: number, ms: number): music.SoundEffect {
        return music.createSoundEffect(wave, f0, f1, vol, 0, ms, SoundExpressionEffect.None, InterpolationCurve.Linear)
    }
    function bg(s: music.SoundEffect) {
        if (on) music.play(s, music.PlaybackMode.InBackground)
    }
    export function move() { bg(fx(WaveShape.Square, 900, 950, 50, 25)) }
    export function select() { bg(fx(WaveShape.Square, 700, 1400, 80, 70)) }
    export function back() { bg(fx(WaveShape.Square, 600, 300, 70, 70)) }
    export function denied() { bg(fx(WaveShape.Square, 200, 160, 90, 150)) }
    export function click() { bg(fx(WaveShape.Noise, 2500, 1500, 90, 30)) }
    export function event() { bg(fx(WaveShape.Sine, 1200, 1800, 60, 60)) }
    export function beep(hz: number) { bg(fx(WaveShape.Square, hz, hz, 70, 60)) }
    export function tone(hz: number, ms: number) { bg(fx(WaveShape.Triangle, hz, hz, 140, ms)) }
    export function done() {
        if (!on) return
        control.runInParallel(() => {
            for (const hz of [523, 659, 784, 1047]) {
                music.play(fx(WaveShape.Square, hz, hz, 90, 90), music.PlaybackMode.UntilDone)
            }
        })
    }
    export function fail() { bg(fx(WaveShape.Sawtooth, 300, 150, 90, 250)) }
    // a stand-in for the sound player / speech modules on practice modules
    export function preview(i: number) {
        if (!on) return
        const f0 = [500, 1000, 2000, 300, 600, 900][i % 6]
        const f1 = [800, 1000, 200, 3000, 1200, 1800][i % 6]
        bg(fx(i == 3 ? WaveShape.Noise : WaveShape.Square, f0, f1, 100, 350))
    }
}
