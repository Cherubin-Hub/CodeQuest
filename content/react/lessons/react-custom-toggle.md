---
title: Extract Reusable Stateful Logic
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A custom hook is a function whose name starts with use and that calls hooks. It shares logic, not state: each call gets its own state. Return a small, predictable API. Avoid hiding unrelated effects behind a generic useMount helper; name the actual behavior.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement useToggle(initial=false) returning [value,toggle]. App calls it twice; #first starts off and #second starts on. Buttons #a and #b toggle only their own value. Use a functional updater.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function useToggle(initial = false) {
  return [initial, () => {}];
}
function App() {
  const [a, toggleA] = useToggle();
  const [b, toggleB] = useToggle(true);
  return (
    <>
      <p id="first">{a ? "on" : "off"}</p>
      <p id="second">{b ? "on" : "off"}</p>
      <button id="a" onClick={toggleA}>
        First
      </button>
      <button id="b" onClick={toggleB}>
        Second
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  return [value, () => setValue((v) => !v)];
}
function App() {
  const [a, toggleA] = useToggle();
  const [b, toggleB] = useToggle(true);
  return (
    <>
      <p id="first">{a ? "on" : "off"}</p>
      <p id="second">{b ? "on" : "off"}</p>
      <button id="a" onClick={toggleA}>
        First
      </button>
      <button id="b" onClick={toggleB}>
        Second
      </button>
    </>
  );
}
=== tests
expr | Each hook call has independent state | text("#first")==="off" && text("#second")==="on" && (await click("#a"),text("#first")==="on" && text("#second")==="on") && (await click("#b"),text("#second")==="off")
