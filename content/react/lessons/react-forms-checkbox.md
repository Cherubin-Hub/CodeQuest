---
title: Checkboxes
kind: theory_practice
---
=== theory
A checkbox is on or off, so its state is a **boolean**. Two things differ from a text input:

- you control it with `checked`, not `value`
- in `onChange` you read `e.target.checked` (`true` or `false`)

```jsx
import { useState } from "react";

function App() {
  const [muted, setMuted] = useState(false);

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={muted}
          onChange={(e) => setMuted(e.target.checked)}
        />
        Mute music
      </label>
      <p>{muted ? "Shhh..." : "Now playing!"}</p>
    </div>
  );
}
```

Wrapping the input in a `<label>` means clicking the words toggles the box too. Handy on small screens!
=== task
Add an "extra shot" option to the coffee order:

1. Add a boolean state variable `extraShot` that starts as `false`.
2. Inside the `<label>`, make the checkbox controlled with `checked={extraShot}` and an `onChange` that stores `e.target.checked`.
3. The paragraph shows `Price: $5` when the box is checked and `Price: $4` when it isn't.
=== hint
`checked={extraShot}`, `onChange={(e) => setExtraShot(e.target.checked)}` and `{extraShot ? 5 : 4}` for the price.
=== starter
import { useState } from "react";

function App() {
  // Add the extraShot state here

  return (
    <div>
      <h2>Flat White</h2>
      <label>
        <input type="checkbox" />
        Extra shot
      </label>
      <p>Price: $4</p>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [extraShot, setExtraShot] = useState(false);

  return (
    <div>
      <h2>Flat White</h2>
      <label>
        <input
          type="checkbox"
          checked={extraShot}
          onChange={(e) => setExtraShot(e.target.checked)}
        />
        Extra shot
      </label>
      <p>Price: ${extraShot ? 5 : 4}</p>
    </div>
  );
}
=== tests
expr | Starts unchecked at $4 | $("input").checked === false && text("p") === "Price: $4"
expr | Checking the box costs $5 | (await click("input"), $("input").checked === true && text("p") === "Price: $5")
expr | Unchecking goes back to $4 | (await click("input"), await click("input"), $("input").checked === false && text("p") === "Price: $4")
code | Reads e.target.checked | /\.target\.checked/
