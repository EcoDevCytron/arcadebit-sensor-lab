// SIMULATOR ONLY: adds a practice servo and opens its lesson.
control.runInParallel(() => {
    pause(2500)
    const e = cat.get(cat.byKey("servo"))
    practice.add(e.i)
    learn.openLesson(e.les)
})
