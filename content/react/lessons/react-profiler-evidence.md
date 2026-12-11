---
title: Collect Commit Evidence with Profiler
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Profiler reports committed render work to onRender. Use it with browser DevTools and representative interactions to investigate a slow subtree. Do not write React state from every onRender callback or you can create a measurement loop. Store diagnostic records outside render for this exercise and inspect them through an explicit action. Production profiling configuration differs from development.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Wrap Counter in Profiler id="counter". onRender records {id,phase,duration} in the supplied measurements array. Counter #inc increments #count. App #inspect shows measurements.length in #samples. Record actualDuration from the callback, not Date.now timing.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
const measurements = [];
function Counter() {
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
  const [samples, setSamples] = useState(0);
  return (
    <>
      <Counter />
      <button id="inspect" onClick={() => setSamples(measurements.length)}>
        Inspect
      </button>
      <p id="samples">{samples}</p>
    </>
  );
}
=== solution
import React, { useState, Profiler } from "react";
const measurements = [];
function Counter() {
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
  const [samples, setSamples] = useState(0);
  return (
    <>
      <Profiler
        id="counter"
        onRender={(id, phase, actualDuration) =>
          measurements.push({ id, phase, duration: actualDuration })
        }
      >
        <Counter />
      </Profiler>
      <button id="inspect" onClick={() => setSamples(measurements.length)}>
        Inspect
      </button>
      <p id="samples">{samples}</p>
    </>
  );
}
=== tests
expr | Records mount and update commits | (await click("#inc"),await click("#inspect"),Number(text("#samples"))>=2 && measurements.some(m=>m.id==="counter" && m.phase==="update" && typeof m.duration==="number"))
