// ============================================================
//  SENSOR:LAB - HELP, settings and about
// ============================================================

namespace help {
    export const CONTROLS = [
        "D-PAD moves and changes values. A chooses or acts. B goes back. MENU opens extra options on every screen.",
        "In a module screen, LEFT/RIGHT switch tabs: SCENE (picture), GRAPH (last 15 s), DATA (numbers) and INFO.",
        "Practice modules: UP/DOWN change the reading, A switches an automatic wave on or off.",
    ]
    export const CONNECT = [
        "Jacdac modules plug into the ARCADE:BIT's Jacdac connection (the bus uses the micro:bit's pin P12).",
        "Chain modules with Jacdac cables or use a hub. Modules can be plugged and unplugged at any time.",
        "New modules appear in EXPLORE within a second. Use MENU > Identify to make a module blink.",
        "Some modules need more power (motors, LED rings): use a Jacdac power module if they reset or flicker.",
    ]
    export const PRACTICE = [
        "Practice modules are virtual Jacdac modules that run inside the ARCADE:BIT. They are real Jacdac services, so EXPLORE, LEARN and the LOGGER use them like plugged-in modules.",
        "Add them from PRACTICE on the home screen, from a lesson's MENU, or in EXPLORE. Up to 8 at once. They are marked P.",
    ]
    export const LOGGER = [
        "The LOGGER records up to 4 values at once. Choose each channel, the sample RATE (10 per second to 1 per minute) and when to STOP.",
        "While recording: A pauses. B stops. After recording you can move a cursor along the graph, zoom with UP/DOWN and see statistics.",
        "USB: connect the micro:bit's USB cable to a computer and open a serial terminal at 115200 baud. Turn USB on to send CSV lines live, or use MENU > Send CSV after recording.",
        "Paste the CSV into a spreadsheet to make your own charts. MENU > Save keeps one recording in memory, even after switching off.",
    ]
    export const TEACHER = [
        "Suggested path: 1) JACDAC BASICS topics 1-4. 2) Light level, Temperature and Button lessons. 3) BASICS 5-8. 4) Any other module.",
        "Every lesson unlocks step by step: MEET IT, TRY IT, HOW IT WORKS, MEASURE, QUIZ. Stars show progress (saved on the console).",
        "No modules for everyone? Students can complete every lesson with PRACTICE modules, then use the real one in a group.",
        "A full manual with all lesson text and quiz answers comes with this program (docs/MANUAL.md).",
    ]
    export const ABOUT = [
        "SENSOR:LAB for the Cytron ARCADE:BIT. A Jacdac data logger and visualiser for the classroom.",
        "Jacdac is an open-source project by Microsoft Research (MIT licence). The service list comes from the Jacdac specification.",
    ]

    export class PagesScr extends learn.PagesScr {
        constructor(title: string, pages: string[]) {
            super(title, pages, -1, null)
        }
    }

    const TOPICS = ["Controls", "Connecting Jacdac", "Practice modules", "Data logger + USB", "For teachers", "Sound: ", "Reset all progress", "About"]
    export function open(i: number) {
        if (i == 0) app.push(new PagesScr("CONTROLS", CONTROLS))
        else if (i == 1) app.push(new PagesScr("CONNECTING", CONNECT))
        else if (i == 2) app.push(new PagesScr("PRACTICE", PRACTICE))
        else if (i == 3) app.push(new PagesScr("LOGGER", LOGGER))
        else if (i == 4) app.push(new PagesScr("TEACHERS", TEACHER))
        else if (i == 5) { save.setSound(!sfx.on); app.toast(sfx.on ? "Sound ON" : "Sound OFF") }
        else if (i == 6) app.menu("RESET PROGRESS?", ["No", "Yes, erase all stars"], j => { if (j == 1) { save.resetProgress(); app.toast("Progress erased") } })
        else app.push(new PagesScr("ABOUT", ABOUT))
    }
    export function menu() {
        const items = TOPICS.slice(0)
        items[5] = "Sound: " + (sfx.on ? "ON" : "OFF")
        app.menu("HELP + SETTINGS", items, open)
    }
}
