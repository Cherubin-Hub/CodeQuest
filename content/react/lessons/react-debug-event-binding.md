---
title: Debug an Event Handler Binding
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Passing a function gives React work to do later. Writing onClick={save()} calls save during rendering. If that function updates state, rendering can loop. Read the first useful Console error, reduce the failing example, and decide whether a value is a function or the result of calling one.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
The Save button must increment #saved only when clicked. The initial count is 0. Repair the binding without removing the save function or calling it during render.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [saved, setSaved] = useState(0);
  function save() {
    setSaved((n) => n + 1);
  }
  return (
    <>
      <p id="saved">{saved}</p>
      <button onClick={save()}>Save</button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function App() {
  const [saved, setSaved] = useState(0);
  function save() {
    setSaved((n) => n + 1);
  }
  return (
    <>
      <p id="saved">{saved}</p>
      <button onClick={save}>Save</button>
    </>
  );
}
=== tests
expr | Saves only on interaction | text("#saved")==="0" && (await click("button"),text("#saved")==="1") && (await click("button"),text("#saved")==="2")
