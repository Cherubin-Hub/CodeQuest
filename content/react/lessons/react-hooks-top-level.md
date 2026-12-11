---
title: Keep Hook Calls in Order
kind: theory_practice
xp: 20
gems: 5
---
=== theory
React associates hook state with call order. Ordinary hooks must run at the top level of a component or custom hook, before early returns. Do not place useState inside a condition or event handler. Conditionally render the output after declaring the hooks. The special use API has different rules; this lesson concerns ordinary hooks.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Repair Counter so it always declares its state, even when hidden. App toggles #toggle between hiding and showing it. #count starts at 0; #inc adds one. Hiding and showing must preserve the count because the Counter component remains mounted.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Counter({ visible }) {
  if (!visible) return null;
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => setCount((n) => n + 1)}>
        Add
      </button>
    </>
  );
}
function App() {
  const [visible, setVisible] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setVisible((v) => !v)}>
        Toggle
      </button>
      <Counter visible={visible} />
    </>
  );
}
=== solution
import React, { useState } from "react";
function Counter({ visible }) {
  const [count, setCount] = useState(0);
  if (!visible) return null;
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => setCount((n) => n + 1)}>
        Add
      </button>
    </>
  );
}
function App() {
  const [visible, setVisible] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setVisible((v) => !v)}>
        Toggle
      </button>
      <Counter visible={visible} />
    </>
  );
}
=== tests
expr | Keeps state through conditional output | (await click("#inc"),await click("#toggle"),$("#count")===null) && (await click("#toggle"),text("#count")==="1")
