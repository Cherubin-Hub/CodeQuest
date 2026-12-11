---
title: Stabilize a Callback without Stale State
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useCallback retains a function identity until its dependencies change. This matters when a memoized child receives that function. A functional state updater can remove a dependency on the current count while preserving correct increments. Never omit real dependencies simply to make a callback appear stable.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Button is memoized and increments diagnostic buttonRenders. App passes add to Button, has #count and an unrelated #tick. Use useCallback with a functional updater so ticking skips Button but clicking #add twice still reaches 2.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, memo } from "react";
let buttonRenders = 0;
const Button = memo(function Button({ onAdd }) {
  buttonRenders++;
  return (
    <button id="add" onClick={onAdd}>
      Add
    </button>
  );
});
function App() {
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);
  const add = () => setCount(count + 1);
  return (
    <>
      <p id="count">{count}</p>
      <Button onAdd={add} />
      <button id="tick" onClick={() => setTick((n) => n + 1)}>
        {tick}
      </button>
    </>
  );
}
=== solution
import React, { useState, useCallback, memo } from "react";
let buttonRenders = 0;
const Button = memo(function Button({ onAdd }) {
  buttonRenders++;
  return (
    <button id="add" onClick={onAdd}>
      Add
    </button>
  );
});
function App() {
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);
  const add = useCallback(() => setCount((n) => n + 1), []);
  return (
    <>
      <p id="count">{count}</p>
      <Button onAdd={add} />
      <button id="tick" onClick={() => setTick((n) => n + 1)}>
        {tick}
      </button>
    </>
  );
}
=== tests
expr | Stable callback skips unrelated rerenders | await (async()=>{const before=buttonRenders;await click("#tick");return buttonRenders===before;})()
expr | Callback never captures stale count | (await click("#add"),await click("#add"),text("#count")==="2")
