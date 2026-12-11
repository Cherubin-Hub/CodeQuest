---
title: Keep Independent Features Independent
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Moving all state to the app root makes unrelated features harder to reuse and can increase work on each change. Keep local state near its owner. Share state only when separate views need the same source of truth. Extraction should preserve behavior rather than simply reduce line count.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Create Counter({id}) with its own count and a button identified by id, reading id: count. App renders left and right counters. Clicking left twice must not change right, and vice versa. Do not keep both counts in App.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Counter({ id }) {
  return <button id={id}>{id}: 0</button>;
}
function App() {
  return (
    <>
      <Counter id="left" />
      <Counter id="right" />
    </>
  );
}
=== solution
import React, { useState } from "react";
function Counter({ id }) {
  const [count, setCount] = useState(0);
  return (
    <button id={id} onClick={() => setCount((n) => n + 1)}>
      {id}: {count}
    </button>
  );
}
function App() {
  return (
    <>
      <Counter id="left" />
      <Counter id="right" />
    </>
  );
}
=== tests
expr | Feature instances are independent | (await click("#left"),await click("#left"),text("#left")==="left: 2" && text("#right")==="right: 0") && (await click("#right"),text("#left")==="left: 2" && text("#right")==="right: 1")
