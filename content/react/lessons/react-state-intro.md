---
title: Meet State
kind: theory_practice
---
=== theory
Try the starter code: click **Water** and nothing changes on screen. The variable `drops` does go up, but React has no idea it should redraw. Worse, every time `App` runs again, `let drops = 0` starts over.

To remember a value between renders *and* update the screen when it changes, a component needs **state**. You get it from the `useState` hook:

```jsx
import { useState } from "react";

function App() {
  const [stars, setStars] = useState(0);

  return <button onClick={() => setStars(stars + 1)}>Stars: {stars}</button>;
}
```

`useState(0)` returns a pair, which we unpack with array destructuring:

- `stars` is the current value (starting at `0`)
- `setStars` is a function that changes it

Calling `setStars(...)` tells React: "store this new value and draw the component again". Only change state through the setter, never with `stars = ...`.
=== task
Fix the plant watering app using state:

1. Import `useState` from `"react"`.
2. Replace the plain `drops` variable with a state variable `drops` (starting at `0`) and its setter `setDrops`.
3. Clicking `Water` should add 1, so the paragraph shows `Water drops: 1`, then `Water drops: 2`, and so on.
=== hint
`const [drops, setDrops] = useState(0);` and in the button: `onClick={() => setDrops(drops + 1)}`.
=== starter
// Import useState here

function App() {
  let drops = 0;

  function handleWater() {
    drops = drops + 1;
  }

  return (
    <div>
      <h2>Thirsty Fern</h2>
      <p>Water drops: {drops}</p>
      <button onClick={handleWater}>Water</button>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [drops, setDrops] = useState(0);

  function handleWater() {
    setDrops(drops + 1);
  }

  return (
    <div>
      <h2>Thirsty Fern</h2>
      <p>Water drops: {drops}</p>
      <button onClick={handleWater}>Water</button>
    </div>
  );
}
=== tests
code | Uses useState | /useState\(\s*0\s*\)/
expr | Starts at Water drops: 0 | text("p") === "Water drops: 0"
expr | One click shows Water drops: 1 | (await click("button"), text("p") === "Water drops: 1")
expr | Three clicks show Water drops: 3 | (await click("button"), await click("button"), await click("button"), text("p") === "Water drops: 3")
