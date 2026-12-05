---
title: The Event Object
kind: theory_practice
---
=== theory
When React calls your handler, it passes one argument: an **event object** (usually named `e`). It describes what just happened.

Two parts you'll use all the time:

- `e.target` is the element the event happened on. For an `<input>`, `e.target.value` is the text currently in it. The `onChange` event fires on every keystroke.
- `e.preventDefault()` stops the browser's default behaviour. Submitting a `<form>` normally reloads the whole page, which would wipe out your app!

```jsx
function App() {
  function handleSubmit(e) {
    e.preventDefault();
    console.log("Saved!");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input onChange={(e) => console.log(e.target.value)} />
      <button>Save</button>
    </form>
  );
}
```

Type in the Preview and watch the Console fill up, one line per change.
=== task
Finish the space launch form:

1. Give the `<input>` an `onChange` handler that logs `Destination: ` followed by the input's current value (for example `Destination: Mars`).
2. Write a `handleSubmit(e)` function inside `App` that calls `e.preventDefault()` and then logs `Launching!`.
3. Attach it to the form with `onSubmit={handleSubmit}`.
=== hint
Use a template string: `` console.log(`Destination: ${e.target.value}`) ``. Don't forget to accept `e` as the handler's parameter.
=== starter
function App() {
  // Write handleSubmit here

  return (
    <form>
      <h2>Mission Control</h2>
      <input placeholder="Where to?" />
      <button>Launch</button>
    </form>
  );
}
=== solution
function App() {
  function handleSubmit(e) {
    e.preventDefault();
    console.log("Launching!");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Mission Control</h2>
      <input
        placeholder="Where to?"
        onChange={(e) => console.log(`Destination: ${e.target.value}`)}
      />
      <button>Launch</button>
    </form>
  );
}
=== tests
expr | Typing Mars logs Destination: Mars | (await type("input", "Mars"), logs().includes("Destination: Mars"))
expr | Typing Venus logs Destination: Venus | (await type("input", "Venus"), logs().includes("Destination: Venus"))
expr | Submitting calls preventDefault | (await submit()).defaultPrevented === true
expr | Submitting logs Launching! | (await submit(), logs().includes("Launching!"))
code | Reads e.target.value | /\.target\.value/
