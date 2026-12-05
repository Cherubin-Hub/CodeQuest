---
title: Callback Props
kind: theory_practice
---
=== theory
Props flow **down**, from parent to child. So how does a child tell its parent that something happened? The parent passes it a **function** as a prop, and the child calls it. These are called **callback props**, and by convention their names start with `on`:

```jsx
function SnackButton({ snack, onPick }) {
  return <button onClick={() => onPick(snack)}>{snack}</button>;
}

// in the parent:
<SnackButton snack="Pretzel" onPick={setFavorite} />
```

The child doesn't know or care what `onPick` does: it just reports "I was picked, here's my value". The parent decides what happens, like updating its own state. That keeps the child simple and reusable.
=== task
1. Finish the `PetOption` component. It receives `name` and `onSelect` props and renders a `<button>` showing the `name`. Clicking it calls `onSelect(name)`.
2. In `App`, render three `PetOption`s with the names `Mochi`, `Biscuit` and `Pepper` (in that order), each with `onSelect={setChosen}`.

The `<p>` should show `Chosen: none` at first, and `Chosen: Biscuit` after clicking Biscuit.
=== hint
Inside `PetOption`: `<button onClick={() => onSelect(name)}>{name}</button>`.
=== starter
import { useState } from "react";

function PetOption({ name, onSelect }) {
  // ...
  return null;
}

function App() {
  const [chosen, setChosen] = useState("none");
  return (
    <div>
      <h2>Adopt a Pet</h2>
      {/* render three PetOption components here */}
      <p>Chosen: {chosen}</p>
    </div>
  );
}
=== solution
import { useState } from "react";

function PetOption({ name, onSelect }) {
  return <button onClick={() => onSelect(name)}>{name}</button>;
}

function App() {
  const [chosen, setChosen] = useState("none");
  return (
    <div>
      <h2>Adopt a Pet</h2>
      <PetOption name="Mochi" onSelect={setChosen} />
      <PetOption name="Biscuit" onSelect={setChosen} />
      <PetOption name="Pepper" onSelect={setChosen} />
      <p>Chosen: {chosen}</p>
    </div>
  );
}
=== tests
expr | Shows three pet buttons | $$("button").length === 3 && text("button:nth-of-type(3)") === "Pepper"
expr | Starts with no pet chosen | text("p") === "Chosen: none"
expr | Clicking a pet updates the parent | (await click("button:nth-of-type(2)"), text("p") === "Chosen: Biscuit") && (await click("button:nth-of-type(1)"), text("p") === "Chosen: Mochi")
expr | PetOption calls onSelect with its name | (async () => { let got; await render(PetOption, { name: "Ziggy", onSelect: (v) => { got = v; } }); await click("button"); return text("button") === "Ziggy" && got === "Ziggy"; })()
code | Passes the callback as onSelect | /onSelect=\{/
