---
title: Refs and Focus
kind: theory_practice
---
=== theory
Usually React handles the page for you. But a few things can only be done by talking to a real DOM element directly, like putting the cursor in an input with `.focus()`. For that you use a **ref**.

```jsx
import { useRef } from "react";

function SearchBar() {
  const boxRef = useRef(null);

  return (
    <>
      <input ref={boxRef} />
      <button onClick={() => boxRef.current.focus()}>Search</button>
    </>
  );
}
```

`useRef(null)` gives you an object like `{ current: null }`. When you write `ref={boxRef}` on a tag, React puts the real element into `boxRef.current` once it's on the page. After that, you can call DOM methods on it.

Unlike state, changing a ref never causes a re-render. Use refs for "reach into the page" jobs, and keep using state for anything that should appear on screen.

In the Preview, click the button and watch the cursor jump into the box.
=== task
In the wizard's spell book, make the `Ready!` button put the cursor into the spell input:

1. Create a ref with `useRef(null)` (import it from `react`).
2. Attach it to the `<input>` with `ref={...}`.
3. When the `<button>` (`Ready!`) is clicked, call `.focus()` on the input through the ref.
=== hint
`const spellRef = useRef(null);`, then `<input ref={spellRef} />` and `onClick={() => spellRef.current.focus()}`.
=== starter
function App() {
  // Create a ref here

  return (
    <div>
      <h2>Spell Book</h2>
      <input placeholder="Type a spell" />
      <button>Ready!</button>
    </div>
  );
}
=== solution
import { useRef } from "react";

function App() {
  const spellRef = useRef(null);

  return (
    <div>
      <h2>Spell Book</h2>
      <input ref={spellRef} placeholder="Type a spell" />
      <button onClick={() => spellRef.current.focus()}>Ready!</button>
    </div>
  );
}
=== tests
code | Uses useRef | /useRef\(/
code | Attaches the ref to the input | /<input[^>]*ref=\{/
expr | Clicking Ready! focuses the input | document.activeElement !== $("input") && (await click("button"), document.activeElement === $("input"))
nocode | Doesn't use autoFocus | /autoFocus/i
