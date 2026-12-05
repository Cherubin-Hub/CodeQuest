---
title: Recap: Effects and Refs
kind: mastery
---
=== theory
Quick recap of this chapter:

- `useEffect(fn)` runs `fn` after render, for work outside React (titles, timers, logs).
- The dependency array controls when: none = every render, `[]` = once, `[x]` = when `x` changes.
- Return a cleanup function to stop what the effect started, like `clearInterval`.
- `useRef(null)` + `ref={...}` gives you the real element, e.g. to call `.focus()`.

Time to use all four in one study timer!
=== task
Build the study timer in `App`:

1. **Title:** an effect with `[task]` as dependencies sets `document.title` to `Focus: <task>` (for example `Focus: Read chapter 3`), or to `Study Timer` when `task` is empty.
2. **Ref:** clicking the `#edit` button (`Edit task`) focuses the `#task` input.
3. **Timer:** clicking `#start` toggles `running`. Its text is `Start` when stopped and `Pause` when running. While `running` is `true`, an effect with `[running]` as dependencies runs a `setInterval` every `1000` ms that adds 1 to `seconds`, and returns a cleanup that calls `clearInterval`. When not running, the effect starts nothing.

`#elapsed` shows `Elapsed: <seconds>s` and starts at `Elapsed: 0s`.
=== hint
In the timer effect, start with `if (!running) return;`, then create the interval and return the cleanup.
=== starter
import { useState } from "react";

function App() {
  const [task, setTask] = useState("");
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  // 1. Title effect   2. Ref for the input   3. Timer effect with cleanup

  return (
    <div>
      <h2>Study Timer</h2>
      <input id="task" value={task} onChange={(e) => setTask(e.target.value)} />
      <button id="edit">Edit task</button>
      <p id="elapsed">Elapsed: {seconds}s</p>
      <button id="start" onClick={() => setRunning(!running)}>
        Start
      </button>
    </div>
  );
}
=== solution
import { useState, useEffect, useRef } from "react";

function App() {
  const [task, setTask] = useState("");
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const taskRef = useRef(null);

  useEffect(() => {
    document.title = task ? `Focus: ${task}` : "Study Timer";
  }, [task]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div>
      <h2>Study Timer</h2>
      <input ref={taskRef} id="task" value={task} onChange={(e) => setTask(e.target.value)} />
      <button id="edit" onClick={() => taskRef.current.focus()}>Edit task</button>
      <p id="elapsed">Elapsed: {seconds}s</p>
      <button id="start" onClick={() => setRunning(!running)}>
        {running ? "Pause" : "Start"}
      </button>
    </div>
  );
}
=== tests
expr | Start runs the timer | text("#elapsed") === "Elapsed: 0s" && (await click("#start"), await wait(1100), text("#elapsed") === "Elapsed: 1s" && text("#start") === "Pause")
expr | Title follows the task | (document.title = "", await type("#task", "Read chapter 3"), document.title === "Focus: Read chapter 3") && (await type("#task", ""), document.title === "Study Timer")
expr | Edit task focuses the input | (await click("#edit"), document.activeElement === $("#task"))
code | Uses [task] and [running] dependency arrays | /\[\s*task\s*\][\s\S]*\[\s*running\s*\]|\[\s*running\s*\][\s\S]*\[\s*task\s*\]/
code | Cleans up the interval | /clearInterval\(/
