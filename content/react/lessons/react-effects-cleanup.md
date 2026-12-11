---
title: Cleaning Up Effects
kind: theory_practice
---
=== theory
Some effects start something that keeps going, like a timer. If the component disappears, that timer would keep ticking in the background. To stop it, **return a cleanup function** from the effect:

```jsx
useEffect(() => {
  const id = setInterval(() => {
    setFuel((f) => f - 1);
  }, 1000);

  return () => clearInterval(id); // cleanup
}, []);
```

React runs the cleanup when the component is removed from the screen (and before re-running the effect, if its dependencies change). Think of it as "undo whatever the effect started".

Two details matter here:

- The dependency array is `[]`, so the effect does not resubscribe for ordinary state changes.
- The updater form `setFuel((f) => f - 1)` always uses the latest value, even though the interval's function was created during the first render.

In the Preview, watch the number tick, then hide the timer: its interval stops with it.

Development Strict Mode can run an extra setup → cleanup → setup cycle to check that synchronization is reversible. Empty dependencies do not guarantee that setup runs only once for the lifetime of an application. List every reactive dependency; calculate derived render values without an effect.
=== task
Finish the `Timer` component so the pizza actually bakes:

1. Add a `useEffect` with an empty dependency array that starts a `setInterval` running every `1000` ms and adds 1 to `seconds` (use the updater form).
2. Return a cleanup function that calls `clearInterval`.

The paragraph `#time` must read `Baking: 0s`, then `Baking: 1s` after one second, and so on. The `App` and its `#toggle` button (which hides and shows the timer) are already done.
=== hint
Save the id: `const id = setInterval(...)`, then `return () => clearInterval(id);`.
=== starter
import { useState, useEffect } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  // Start an interval here, and clean it up

  return <p id="time">Baking: {seconds}s</p>;
}

function App() {
  const [baking, setBaking] = useState(true);

  return (
    <div>
      <h2>Pizza Oven</h2>
      {baking && <Timer />}
      <button id="toggle" onClick={() => setBaking(!baking)}>
        {baking ? "Stop" : "Start"}
      </button>
    </div>
  );
}
=== solution
import { useState, useEffect } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <p id="time">Baking: {seconds}s</p>;
}

function App() {
  const [baking, setBaking] = useState(true);

  return (
    <div>
      <h2>Pizza Oven</h2>
      {baking && <Timer />}
      <button id="toggle" onClick={() => setBaking(!baking)}>
        {baking ? "Stop" : "Start"}
      </button>
    </div>
  );
}
=== tests
expr | Starts at 0 seconds | text("#time") === "Baking: 0s"
expr | Ticks after one second | (await wait(1100), text("#time") === "Baking: 1s")
code | Starts an interval in an effect | /useEffect\([\s\S]*setInterval\(/
code | Cleans up with clearInterval | /return\s*\(\)\s*=>\s*\{?\s*clearInterval\(/
expr | The toggle still hides the timer | (await click("#toggle"), $("#time") === null && text("#toggle") === "Start")
