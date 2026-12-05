---
title: Updater Functions
kind: theory_practice
---
=== theory
Here's a surprise. What does this button add?

```jsx
<button onClick={() => {
  setGems(gems + 1);
  setGems(gems + 1);
}}>Double gem</button>
```

Only **1**, not 2! Inside one click, `gems` is a fixed snapshot of the value from the current render. Both lines compute `0 + 1` and ask React to store `1`. The new value only appears in the *next* render.

When the new value depends on the old one, pass the setter an **updater function** instead. React calls it with the latest pending value:

```jsx
setGems((g) => g + 1);
setGems((g) => g + 1); // now really +2
```

React queues the updaters and runs them in order: `0 → 1 → 2`. A common habit is to name the parameter after the first letter of the state variable.
=== task
The rocket's `+3 boost` button is broken: it calls `setFuel(fuel + 1)` three times but only adds 1.

Fix `handleBoost` so each of its three calls uses an updater function, making the button add 3. Keep the `+1` button working. The paragraph shows `Fuel: ` and the current amount, e.g. `Fuel: 3`.
=== hint
Change each line to `setFuel((f) => f + 1);`.
=== starter
import { useState } from "react";

function App() {
  const [fuel, setFuel] = useState(0);

  function handleBoost() {
    // Fix these three lines
    setFuel(fuel + 1);
    setFuel(fuel + 1);
    setFuel(fuel + 1);
  }

  return (
    <div>
      <h2>Rocket Fuel</h2>
      <p>Fuel: {fuel}</p>
      <button onClick={() => setFuel(fuel + 1)}>+1</button>
      <button onClick={handleBoost}>+3 boost</button>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [fuel, setFuel] = useState(0);

  function handleBoost() {
    setFuel((f) => f + 1);
    setFuel((f) => f + 1);
    setFuel((f) => f + 1);
  }

  return (
    <div>
      <h2>Rocket Fuel</h2>
      <p>Fuel: {fuel}</p>
      <button onClick={() => setFuel(fuel + 1)}>+1</button>
      <button onClick={handleBoost}>+3 boost</button>
    </div>
  );
}
=== tests
expr | +1 still adds one | (await click($$("button")[0]), text("p") === "Fuel: 1")
expr | +3 boost adds three | (await click($$("button")[1]), text("p") === "Fuel: 3")
expr | Mixing the buttons works | (await click($$("button")[1]), await click($$("button")[0]), await click($$("button")[1]), text("p") === "Fuel: 7")
code | Uses an updater function | /setFuel\(\s*\(?\s*\w+\s*\)?\s*=>/
