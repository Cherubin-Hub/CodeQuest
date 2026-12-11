---
title: Skip Unchanged Child Props
kind: theory_practice
xp: 20
gems: 5
---
=== theory
memo can skip rerendering a component when its props compare equal. It does not block the component’s own state or context updates, and unstable object/function props can defeat the optimization. Prefer clear state placement before adding memo. This lesson measures render calls only as an optimization check, not an app behavior contract.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Create Display=memo(function Display({label}){...}) rendering #label. Increment module-level displayRenders inside it for this diagnostic exercise only. App has an unrelated #tick counter and passes the constant label Stable. Clicking Tick should not increase displayRenders.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
let displayRenders = 0;
function Display({ label }) {
  displayRenders++;
  return <p id="label">{label}</p>;
}
function App() {
  const [tick, setTick] = useState(0);
  return (
    <>
      <Display label="Stable" />
      <button id="tick" onClick={() => setTick((n) => n + 1)}>
        {tick}
      </button>
    </>
  );
}
=== solution
import React, { useState, memo } from "react";
let displayRenders = 0;
const Display = memo(function Display({ label }) {
  displayRenders++;
  return <p id="label">{label}</p>;
});
function App() {
  const [tick, setTick] = useState(0);
  return (
    <>
      <Display label="Stable" />
      <button id="tick" onClick={() => setTick((n) => n + 1)}>
        {tick}
      </button>
    </>
  );
}
=== tests
expr | Skips an unchanged child | await (async()=>{const before=displayRenders;await click("#tick");return text("#label")==="Stable" && text("#tick")==="1" && displayRenders===before;})()
