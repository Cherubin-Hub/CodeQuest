---
title: Final Project: Workout Tracker
kind: project
xp: 100
gems: 25
---
=== theory
Welcome to the **final project of the Beginner level**! Pass it and you complete the level. This time there are no small steps: you get a brief and an almost empty editor, and you build the whole app yourself.

**The brief:** build a **Workout Tracker**. The user logs workouts with a form (an exercise name and how many minutes), sees them in a list, marks each one done or removes it, and gets a running summary of how much they've finished. Filter buttons switch between all workouts, the ones still to do and the finished ones.

**Skills you'll pull together:**

- JSX and components, with a `WorkoutItem` component that gets its data and callbacks through **props**
- **State** with an array of objects, updated without mutating it (add, toggle, remove)
- A controlled **form** with `onSubmit` and `e.preventDefault()`
- **Lists and keys**, **conditional rendering** and values **derived** from state
- **Lifting state up**: `App` owns the workouts and `WorkoutItem` just calls the functions it's given
- A **ref** and an **effect** to put the cursor in the first input when the app loads

**Tips:**

1. Build it in small pieces and press Run often. Get the form adding items first, then toggling and removing, then the summary and the filters.
2. Keep only what you can't calculate in state (the workouts, the form inputs, the current filter). Work out the summary and the filtered list from them on every render.
3. The minutes input gives you a string. Turn it into a number with `Number(...)` before you store it, or your totals will come out wrong.
=== task
Build the app in `App.jsx`. The tests rely on the exact text, ids and class names below.

1. `App` renders an `<h1>` with the text `Workout Tracker`.
2. A `<form>` holds a controlled `<input id="exercise" placeholder="Exercise" />`, a controlled `<input id="minutes" type="number" placeholder="Minutes" />` and a `<button>` with the text `Add workout`.
3. Use a ref and an effect so the `#exercise` input is **focused** when the app first loads.
4. Keep a `nextId` ref initialized to `1` so rapid additions have distinct ids. Submitting the form calls `e.preventDefault()` and adds `{ id: nextId.current++, name, minutes, done: false }` to the **end** of the workouts list (store `minutes` as a number), then clears both inputs. If the exercise name is blank (after `trim()`) or the minutes are not a finite number greater than `0`, nothing is added.
5. The workouts start as an empty array. While there are no workouts at all, show `<p className="empty">No workouts yet.</p>`.
6. Make a `WorkoutItem` component that takes the props `workout`, `onToggle` and `onRemove` and renders an `<li>` containing:
   - `<span className="name">` with the exercise name
   - `<span className="minutes">` with the text `<minutes> min` (e.g. `15 min`)
   - `<button className="toggle">` that calls `onToggle`. Its text is `Done`, or `Undo` when the workout is done.
   - `<button className="remove">` with the text `Remove` that calls `onRemove`.

   The `<li>` gets `className="done"` when the workout is done. `App` renders one `WorkoutItem` per workout inside a `<ul>`, with a `key`.
7. A `<p className="summary">` shows `<done> of <total> done, <minutes> min completed`, where the minutes add up only the **done** workouts (e.g. `1 of 2 done, 30 min completed`).
8. Three filter buttons: `<button id="show-all">All</button>`, `<button id="show-active">To do</button>` and `<button id="show-done">Done</button>`. The list shows all workouts, only unfinished ones or only finished ones. It starts on All. The summary always counts every workout.
=== hint
Keep four pieces of state in `App`: `workouts`, `exercise`, `minutes` and `filter`. Add with `setWorkouts([...workouts, newWorkout])`, toggle with `workouts.map(...)` returning a copy like `{ ...w, done: !w.done }` for the matching id, and remove with `workouts.filter(...)`. Pass `WorkoutItem` arrow functions such as `onToggle={() => toggle(w.id)}`. For the summary, filter the done workouts and add up their minutes with a loop or `reduce`. For focus, create `useRef(null)`, put it on the input, and call `.focus()` inside `useEffect(..., [])`.
=== starter
import { useState, useEffect, useRef } from "react";

// 1. A WorkoutItem component: name, minutes, a Done/Undo button and a Remove button

function App() {
  // 2. State: the workouts, the two form inputs and the current filter
  // 3. A ref + effect to focus the exercise input on load
  // 4. Functions to add, toggle and remove workouts
  // 5. The summary and the filtered list, worked out from state

  return (
    <div>
      <h1>Workout Tracker</h1>
      {/* the form, the summary, the filter buttons and the list go here */}
    </div>
  );
}
=== solution
import { useState, useEffect, useRef } from "react";

function WorkoutItem({ workout, onToggle, onRemove }) {
  return (
    <li className={workout.done ? "done" : ""}>
      <span className="name">{workout.name}</span>{" "}
      <span className="minutes">{workout.minutes} min</span>{" "}
      <button className="toggle" onClick={onToggle}>
        {workout.done ? "Undo" : "Done"}
      </button>
      <button className="remove" onClick={onRemove}>
        Remove
      </button>
    </li>
  );
}

function App() {
  const [workouts, setWorkouts] = useState([]);
  const [exercise, setExercise] = useState("");
  const [minutes, setMinutes] = useState("");
  const [filter, setFilter] = useState("all");
  const exerciseRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => {
    exerciseRef.current.focus();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const mins = Number(minutes);
    if (exercise.trim() === "" || !(mins > 0) || !Number.isFinite(mins)) return;
    setWorkouts([
      ...workouts,
      {
        id: nextId.current++,
        name: exercise.trim(),
        minutes: mins,
        done: false,
      },
    ]);
    setExercise("");
    setMinutes("");
  }

  function toggle(id) {
    setWorkouts(
      workouts.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    );
  }

  function remove(id) {
    setWorkouts(workouts.filter((w) => w.id !== id));
  }

  const finished = workouts.filter((w) => w.done);
  const finishedMinutes = finished.reduce((sum, w) => sum + w.minutes, 0);

  const visible = workouts.filter((w) => {
    if (filter === "active") return !w.done;
    if (filter === "done") return w.done;
    return true;
  });

  return (
    <div>
      <h1>Workout Tracker</h1>

      <form onSubmit={handleSubmit}>
        <input
          id="exercise"
          ref={exerciseRef}
          placeholder="Exercise"
          value={exercise}
          onChange={(e) => setExercise(e.target.value)}
        />
        <input
          id="minutes"
          type="number"
          placeholder="Minutes"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
        />
        <button>Add workout</button>
      </form>

      <p className="summary">
        {finished.length} of {workouts.length} done, {finishedMinutes} min
        completed
      </p>

      <div>
        <button id="show-all" onClick={() => setFilter("all")}>
          All
        </button>
        <button id="show-active" onClick={() => setFilter("active")}>
          To do
        </button>
        <button id="show-done" onClick={() => setFilter("done")}>
          Done
        </button>
      </div>

      {workouts.length === 0 && <p className="empty">No workouts yet.</p>}

      <ul>
        {visible.map((w) => (
          <WorkoutItem
            key={w.id}
            workout={w}
            onToggle={() => toggle(w.id)}
            onRemove={() => remove(w.id)}
          />
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Shows the title and "No workouts yet." when the list is empty | text("h1") === "Workout Tracker" && text(".empty") === "No workouts yet." && $$("li").length === 0
expr | The form has an Exercise input, a number Minutes input and an Add workout button | $("form #exercise").placeholder === "Exercise" && $("form #minutes").placeholder === "Minutes" && $("#minutes").type === "number" && text("form button") === "Add workout"
expr | The exercise input is focused when the app loads | root.ownerDocument.activeElement === $("#exercise")
expr | Adding a workout shows it in the list | (await type("#exercise", "Push-ups"), await type("#minutes", "15"), await submit(), $$("li").length === 1 && text("li .name") === "Push-ups" && text("li .minutes") === "15 min" && $(".empty") === null)
expr | New workouts go to the end, the form clears and the page doesn't reload | (await type("#exercise", "Squats"), await type("#minutes", "10"), await submit(), await type("#exercise", "Plank"), await type("#minutes", "5"), (await submit()).defaultPrevented && $$("li").length === 2 && text("li:nth-child(2) .name") === "Plank" && $("#exercise").value === "" && $("#minutes").value === "")
expr | A blank exercise or minutes of 0 or less are ignored | (await type("#exercise", "   "), await type("#minutes", "10"), await submit(), await type("#exercise", "Run"), await type("#minutes", "0"), await submit(), await type("#exercise", "Swim"), await type("#minutes", ""), await submit(), $$("li").length === 0)
expr | The Done button marks a workout done and Undo reverts it | (await type("#exercise", "Yoga"), await type("#minutes", "20"), await submit(), await click("li .toggle"), $("li").className === "done" && text("li .toggle") === "Undo") && (await click("li .toggle"), $("li").className !== "done" && text("li .toggle") === "Done")
expr | Remove deletes only that workout | (await type("#exercise", "Lunges"), await type("#minutes", "8"), await submit(), await type("#exercise", "Burpees"), await type("#minutes", "6"), await submit(), await click("li:nth-child(1) .remove"), $$("li").length === 1 && text("li .name") === "Burpees")
expr | The summary counts done workouts and their minutes | text(".summary") === "0 of 0 done, 0 min completed" && (await type("#exercise", "Cycling"), await type("#minutes", "20"), await submit(), await type("#exercise", "Rowing"), await type("#minutes", "30"), await submit(), await click("li:nth-child(2) .toggle"), text(".summary") === "1 of 2 done, 30 min completed") && (await click("li:nth-child(1) .toggle"), text(".summary") === "2 of 2 done, 50 min completed")
expr | Filter buttons are labelled All, To do and Done | text("#show-all") === "All" && text("#show-active") === "To do" && text("#show-done") === "Done"
expr | The filters show to-do, done or all workouts | (await type("#exercise", "Jog"), await type("#minutes", "25"), await submit(), await type("#exercise", "Stretch"), await type("#minutes", "10"), await submit(), await type("#exercise", "Pull-ups"), await type("#minutes", "5"), await submit(), await click("li:nth-child(2) .toggle"), await click("#show-active"), $$("li").length === 2 && text("li:nth-child(2) .name") === "Pull-ups" && text(".summary") === "1 of 3 done, 10 min completed") && (await click("#show-done"), $$("li").length === 1 && text("li .name") === "Stretch") && (await click("#show-all"), $$("li").length === 3)
expr | WorkoutItem shows a workout from its props and calls onToggle and onRemove | await (async () => { const calls = []; await render(WorkoutItem, { workout: { id: 7, name: "Plank", minutes: 5, done: true }, onToggle: () => calls.push("toggle"), onRemove: () => calls.push("remove") }); const ok = text(".name") === "Plank" && text(".minutes") === "5 min" && text(".toggle") === "Undo" && text(".remove") === "Remove" && $("li").className === "done"; await click(".toggle"); await click(".remove"); return ok && calls.join(",") === "toggle,remove"; })()

expr | Rapid additions keep separate workout identities | await (async () => { const original = Date.now; Date.now = () => 123; try { await type("#exercise", "Run"); await type("#minutes", "10"); await submit(); await type("#exercise", "Walk"); await type("#minutes", "5"); await submit(); await click("li:first-child .toggle"); return text(".summary") === "1 of 2 done, 10 min completed" && text("li:nth-child(2) .toggle") === "Done"; } finally { Date.now = original; } })()
