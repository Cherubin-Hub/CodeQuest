---
title: Submitting Forms
kind: theory_practice
---
=== theory
Wrapping inputs in a `<form>` gives you a bonus: pressing **Enter** in a field or clicking a button inside the form both fire the form's `onSubmit` event. Handle it on the `<form>`, not on the button.

Remember the default behaviour from the Events chapter: a submit reloads the page. Always call `e.preventDefault()` first. Then use the state you collected, and often reset the input by setting its state back to `""`:

```jsx
function handleSubmit(e) {
  e.preventDefault();
  if (code.trim() === "") return; // ignore empty submits
  setMessage(`Code ${code} redeemed!`);
  setCode(""); // clears the controlled input
}
```

Because the input is controlled, clearing the state clears the box on screen too. That's the power of a single source of truth.
=== task
Finish the starship crew sign-up. The controlled `name` input is ready.

1. Write `handleSubmit(e)` and attach it with `onSubmit={handleSubmit}` on the `<form>`.
2. It must call `e.preventDefault()`.
3. If the trimmed name is empty, do nothing else.
4. Otherwise set the `welcome` state to `Welcome aboard, ` + name + `!` (e.g. `Welcome aboard, Nova!`) and clear the input.

The `<p>` already only shows when `welcome` isn't empty.
=== hint
``setWelcome(`Welcome aboard, ${name}!`);`` then `setName("");`. Use `name.trim() === ""` for the empty check.
=== starter
import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [welcome, setWelcome] = useState("");

  // Write handleSubmit here

  return (
    <div>
      <h2>Join the Crew</h2>
      <form>
        <input
          placeholder="Crew name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button>Sign up</button>
      </form>
      {welcome && <p>{welcome}</p>}
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [welcome, setWelcome] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (name.trim() === "") return;
    setWelcome(`Welcome aboard, ${name}!`);
    setName("");
  }

  return (
    <div>
      <h2>Join the Crew</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Crew name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button>Sign up</button>
      </form>
      {welcome && <p>{welcome}</p>}
    </div>
  );
}
=== tests
expr | Submitting calls preventDefault | (await submit()).defaultPrevented === true
expr | Submitting a name shows the welcome | (await type("input", "Nova"), await submit(), text("p") === "Welcome aboard, Nova!")
expr | The input is cleared after submitting | (await type("input", "Orion"), await submit(), $("input").value === "" && text("p") === "Welcome aboard, Orion!")
expr | An empty name is ignored | (await type("input", "   "), await submit(), $("p") === null)
