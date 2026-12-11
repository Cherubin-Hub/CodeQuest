---
title: Custom Hook Invariants
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A hook can enforce a reusable state rule such as a nonnegative count. Keep the invariant inside the hook so every consumer gets the same behavior. Expose domain operations rather than a raw setter when callers should not bypass that rule.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement useCounter(initial=0) returning {count,increment,decrement,reset}. Count must never be negative. Reset restores the initial value. App starts at 1 and wires #inc, #dec and #reset.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function useCounter(initial = 0) {
  return { count: initial, increment() {}, decrement() {}, reset() {} };
}
function App() {
  const c = useCounter(1);
  return (
    <>
      <p id="count">{c.count}</p>
      <button id="inc" onClick={c.increment}>
        Add
      </button>
      <button id="dec" onClick={c.decrement}>
        Subtract
      </button>
      <button id="reset" onClick={c.reset}>
        Reset
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function useCounter(initial = 0) {
  const [count, setCount] = useState(Math.max(0, initial));
  return {
    count,
    increment: () => setCount((n) => n + 1),
    decrement: () => setCount((n) => Math.max(0, n - 1)),
    reset: () => setCount(Math.max(0, initial)),
  };
}
function App() {
  const c = useCounter(1);
  return (
    <>
      <p id="count">{c.count}</p>
      <button id="inc" onClick={c.increment}>
        Add
      </button>
      <button id="dec" onClick={c.decrement}>
        Subtract
      </button>
      <button id="reset" onClick={c.reset}>
        Reset
      </button>
    </>
  );
}
=== tests
expr | Enforces floor and reset | (await click("#dec"),await click("#dec"),text("#count")==="0") && (await click("#inc"),await click("#inc"),await click("#reset"),text("#count")==="1")
