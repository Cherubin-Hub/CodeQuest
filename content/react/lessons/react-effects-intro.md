---
title: Your First Effect
kind: theory_practice
---
=== theory
A component's main job is to return JSX. But sometimes you need to touch something **outside** React: the browser tab's title, a timer, the console. That kind of work is called a **side effect**, and React gives you a hook for it: `useEffect`.

```jsx
import { useState, useEffect } from "react";

function App() {
  const [gems, setGems] = useState(0);

  useEffect(() => {
    document.title = `Gems: ${gems}`;
  });

  return <button onClick={() => setGems(gems + 1)}>Mine</button>;
}
```

You pass `useEffect` a function. React calls it **after** the component has rendered and the page is updated. Without any extra argument, the effect runs after *every* render, so each click re-renders the button and then refreshes the title.

Keep the JSX part pure (just describe the screen) and put outside-world chores inside effects.
=== task
The `App` below already counts coins. Add a `useEffect` (import it from `react` next to `useState`) that sets `document.title` to `Coins: ` followed by the number of coins, for example `Coins: 0` at the start and `Coins: 2` after two clicks.

Keep the `<button>` (`Collect coin`) and the `<p>` (`Coins: 0`, `Coins: 1`, ...) working as they are.
=== hint
Inside the effect, assign a template string to `document.title`, like ``document.title = `Coins: ${coins}`;``.
=== starter
import { useState } from "react";

function App() {
  const [coins, setCoins] = useState(0);

  // Add a useEffect here that updates document.title

  return (
    <div>
      <h2>Coin Collector</h2>
      <p>Coins: {coins}</p>
      <button onClick={() => setCoins(coins + 1)}>Collect coin</button>
    </div>
  );
}
=== solution
import { useState, useEffect } from "react";

function App() {
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    document.title = `Coins: ${coins}`;
  });

  return (
    <div>
      <h2>Coin Collector</h2>
      <p>Coins: {coins}</p>
      <button onClick={() => setCoins(coins + 1)}>Collect coin</button>
    </div>
  );
}
=== tests
code | Uses useEffect | /useEffect\(/
expr | Title is set after the first render | document.title === "Coins: 0"
expr | Title follows the clicks | (document.title = "", await click("button"), await click("button"), document.title === "Coins: 2")
expr | The paragraph still counts | (await click("button"), text("p") === "Coins: 1")
