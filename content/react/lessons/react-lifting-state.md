---
title: Lifting State Up
kind: theory_practice
---
=== theory
Each component's state is private. If `TempControls` keeps the temperature in its own `useState`, its sibling `TempDisplay` can't see it, and the two drift apart.

The fix is called **lifting state up**: move the state into the closest **parent** that contains both children, then pass it down as props.

```jsx
function App() {
  const [temp, setTemp] = useState(20);
  return (
    <>
      <TempDisplay temp={temp} />
      <TempControls temp={temp} setTemp={setTemp} />
    </>
  );
}
```

Now there is one source of truth. The display only *reads* `temp`; the controls receive `setTemp` so their buttons can change the parent's state. Press the buttons in the Preview and both parts stay in sync.
=== task
Right now `TempControls` has its own state, so the display never changes. Lift the state up:

1. In `App`, create the state `temp` (starting at `20`) with `setTemp`.
2. Pass `temp` to `TempDisplay`, and both `temp` and `setTemp` to `TempControls`.
3. Change `TempControls` to use the `temp` and `setTemp` props instead of its own state. Keep its two buttons in this order: `Warmer` (+1) then `Cooler` (−1).

`TempDisplay` shows `<p className="display">Temperature: 20</p>` (with the current number).
=== hint
`function TempControls({ temp, setTemp })`, and delete the `useState` line inside it.
=== starter
import { useState } from "react";

function TempDisplay({ temp }) {
  return <p className="display">Temperature: {temp}</p>;
}

function TempControls() {
  // This state is private, so TempDisplay never sees it. Lift it up!
  const [temp, setTemp] = useState(20);
  return (
    <div>
      <button onClick={() => setTemp(temp + 1)}>Warmer</button>
      <button onClick={() => setTemp(temp - 1)}>Cooler</button>
    </div>
  );
}

function App() {
  // ...
  return (
    <div>
      <h2>Cozy Cabin Thermostat</h2>
      <TempDisplay temp={20} />
      <TempControls />
    </div>
  );
}
=== solution
import { useState } from "react";

function TempDisplay({ temp }) {
  return <p className="display">Temperature: {temp}</p>;
}

function TempControls({ temp, setTemp }) {
  return (
    <div>
      <button onClick={() => setTemp(temp + 1)}>Warmer</button>
      <button onClick={() => setTemp(temp - 1)}>Cooler</button>
    </div>
  );
}

function App() {
  const [temp, setTemp] = useState(20);
  return (
    <div>
      <h2>Cozy Cabin Thermostat</h2>
      <TempDisplay temp={temp} />
      <TempControls temp={temp} setTemp={setTemp} />
    </div>
  );
}
=== tests
expr | Starts at 20 | text(".display") === "Temperature: 20"
expr | Warmer updates the display | (await click("button"), await click("button"), text(".display") === "Temperature: 22")
expr | Cooler updates the display | (await click("button:nth-child(2)"), text(".display") === "Temperature: 19")
expr | TempControls uses the setTemp prop | (async () => { let got; await render(TempControls, { temp: 5, setTemp: (v) => { got = v; } }); await click("button"); return typeof got === "function" ? got(5) === 6 : got === 6; })()
code | Passes setTemp down as a prop | /setTemp=\{setTemp\}/
