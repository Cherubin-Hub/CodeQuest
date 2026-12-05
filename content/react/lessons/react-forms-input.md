---
title: Controlled Text Inputs
kind: theory_practice
---
=== theory
In the Events chapter you *logged* what was typed. Now that you know state, you can keep the text in state and show it anywhere on the page.

A **controlled input** gets its `value` from state, and its `onChange` writes every keystroke back into state:

```jsx
import { useState } from "react";

function App() {
  const [hero, setHero] = useState("");

  return (
    <div>
      <input value={hero} onChange={(e) => setHero(e.target.value)} />
      <h3>Hero: {hero}</h3>
    </div>
  );
}
```

The loop goes: you type → `onChange` runs → state updates → React re-renders → the input shows the new state. State is the single source of truth, so the heading and the input can never disagree.

If you set `value` but forget `onChange`, the input becomes read-only: React keeps resetting it to the state!
=== task
Build a live pet name tag:

1. Add a state variable `name` that starts as an empty string `""`.
2. Make the `<input>` controlled with `value={name}` and an `onChange` that stores `e.target.value`.
3. The paragraph shows `Tag reads: ` followed by the typed name, e.g. `Tag reads: Biscuit`.
=== hint
`const [name, setName] = useState("");`, then `onChange={(e) => setName(e.target.value)}` and `{name}` in the paragraph.
=== starter
import { useState } from "react";

function App() {
  // Add the name state here

  return (
    <div>
      <h2>Engrave a Pet Tag</h2>
      <input placeholder="Pet name" />
      <p>Tag reads: </p>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [name, setName] = useState("");

  return (
    <div>
      <h2>Engrave a Pet Tag</h2>
      <input
        placeholder="Pet name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <p>Tag reads: {name}</p>
    </div>
  );
}
=== tests
expr | Starts empty | text("p") === "Tag reads:" && $("input").value === ""
expr | Typing Biscuit updates the tag | (await type("input", "Biscuit"), text("p") === "Tag reads: Biscuit")
expr | Typing Pickle updates the tag | (await type("input", "Pickle"), text("p") === "Tag reads: Pickle" && $("input").value === "Pickle")
code | The input is controlled | /value=\{name\}/
