---
title: Select Menus
kind: theory_practice
---
=== theory
A `<select>` dropdown works just like a text input in React: put the chosen option in state, pass it as `value`, and update it in `onChange`.

```jsx
import { useState } from "react";

function App() {
  const [size, setSize] = useState("medium");

  return (
    <div>
      <select value={size} onChange={(e) => setSize(e.target.value)}>
        <option value="small">Small</option>
        <option value="medium">Medium</option>
        <option value="large">Large</option>
      </select>
      <p>You picked a {size} pizza.</p>
    </div>
  );
}
```

Each `<option>` has a `value`; that's the string you get in `e.target.value`. The text between the tags is just what the player sees. In React you choose the starting option with the state's initial value, not with a `selected` attribute.
=== task
Build the space travel planner:

1. Add a state variable `planet` that starts as `"Mars"`.
2. Make the `<select>` controlled with `value={planet}` and an `onChange`.
3. The paragraph shows `Next stop: ` + the planet + ` (` + its travel time from the `travelMonths` object + ` months)`, e.g. `Next stop: Mars (7 months)` or `Next stop: Jupiter (24 months)`.
=== hint
Look up the months with `travelMonths[planet]`.
=== starter
import { useState } from "react";

const travelMonths = { Mars: 7, Venus: 5, Jupiter: 24 };

function App() {
  // Add the planet state here

  return (
    <div>
      <h2>Galactic Travel Desk</h2>
      <select>
        <option value="Mars">Mars</option>
        <option value="Venus">Venus</option>
        <option value="Jupiter">Jupiter</option>
      </select>
      <p>Next stop: Mars (7 months)</p>
    </div>
  );
}
=== solution
import { useState } from "react";

const travelMonths = { Mars: 7, Venus: 5, Jupiter: 24 };

function App() {
  const [planet, setPlanet] = useState("Mars");

  return (
    <div>
      <h2>Galactic Travel Desk</h2>
      <select value={planet} onChange={(e) => setPlanet(e.target.value)}>
        <option value="Mars">Mars</option>
        <option value="Venus">Venus</option>
        <option value="Jupiter">Jupiter</option>
      </select>
      <p>Next stop: {planet} ({travelMonths[planet]} months)</p>
    </div>
  );
}
=== tests
expr | Starts on Mars | $("select").value === "Mars" && text("p") === "Next stop: Mars (7 months)"
expr | Choosing Jupiter updates the text | (await type("select", "Jupiter"), text("p") === "Next stop: Jupiter (24 months)")
expr | Choosing Venus updates the text | (await type("select", "Venus"), $("select").value === "Venus" && text("p") === "Next stop: Venus (5 months)")
code | The select is controlled | /value=\{planet\}/
