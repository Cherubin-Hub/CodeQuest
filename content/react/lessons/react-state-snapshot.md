---
title: State Is a Render Snapshot
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A render sees one snapshot of state. Calling a setter queues the next render; it does not rewrite a value captured by the current handler. When two updates depend on the previous value, pass an updater function for each. React processes those updaters in order. Updaters must be pure because development checks may call them again.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
The #add button must add exactly 2 per click, starting at 0 in #count. Queue two separate updater calls, each adding 1. Keep Reset working.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button
        id="add"
        onClick={() => {
          setCount(count + 1);
          setCount(count + 1);
        }}
      >
        Add two
      </button>
      <button id="reset" onClick={() => setCount(0)}>
        Reset
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button
        id="add"
        onClick={() => {
          setCount((n) => n + 1);
          setCount((n) => n + 1);
        }}
      >
        Add two
      </button>
      <button id="reset" onClick={() => setCount(0)}>
        Reset
      </button>
    </>
  );
}
=== tests
expr | Queues both increments | text("#count")==="0" && (await click("#add"),text("#count")==="2") && (await click("#add"),text("#count")==="4")
expr | Reset works | (await click("#add"),await click("#reset"),text("#count")==="0")
