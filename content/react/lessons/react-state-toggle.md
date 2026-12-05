---
title: Toggling with Booleans
kind: theory_practice
---
=== theory
State can hold any value, not just numbers. A **boolean** is perfect for anything that is on or off: a menu that opens, a light switch, a spoiler.

To flip a boolean, set it to its opposite with `!`:

```jsx
import { useState } from "react";

function App() {
  const [lightOn, setLightOn] = useState(false);

  return (
    <div>
      <button onClick={() => setLightOn(!lightOn)}>
        {lightOn ? "Turn off" : "Turn on"}
      </button>
      {lightOn && <p>The lamp glows warmly.</p>}
    </div>
  );
}
```

This combines state with the conditional rendering you already know: the ternary changes the button label, and `&&` shows the paragraph only while `lightOn` is `true`. Click the button a few times in the Preview to see it flip.
=== task
Make the secret recipe card toggle:

1. Add a boolean state variable `open` that starts as `false`.
2. The button's text is `Show recipe` when closed and `Hide recipe` when open.
3. Clicking the button flips `open`.
4. Only while open, show a `<p>` with the text `Secret ingredient: cinnamon`.
=== hint
`const [open, setOpen] = useState(false);` then `onClick={() => setOpen(!open)}` and `{open && <p>...</p>}`.
=== starter
import { useState } from "react";

function App() {
  // Add the open state here

  return (
    <div>
      <h2>Grandma's Pancakes</h2>
      <button>Show recipe</button>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <h2>Grandma's Pancakes</h2>
      <button onClick={() => setOpen(!open)}>
        {open ? "Hide recipe" : "Show recipe"}
      </button>
      {open && <p>Secret ingredient: cinnamon</p>}
    </div>
  );
}
=== tests
expr | Starts closed | text("button") === "Show recipe" && $("p") === null
expr | One click opens the card | (await click("button"), text("button") === "Hide recipe" && text("p") === "Secret ingredient: cinnamon")
expr | A second click closes it again | (await click("button"), await click("button"), text("button") === "Show recipe" && $("p") === null)
code | Starts with useState(false) | /useState\(\s*false\s*\)/
