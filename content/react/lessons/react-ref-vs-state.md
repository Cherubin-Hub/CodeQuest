---
title: Refs Remember Without Rendering
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Changing ref.current does not schedule a render. Use refs for resources or mutable values that are not themselves displayed; use state for information the screen must reflect. A ref can hold a lifetime counter while state controls a preview snapshot, but deriving visible UI directly from an untracked ref creates stale output.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App has a ref visits initially 0 and state shown initially 0. #record increments visits.current without changing #shown. #show copies the current count into shown. #reset clears both. Do not trigger a render when recording.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useRef } from "react";
function App() {
  const visits = useRef(0);
  const [shown, setShown] = useState(0);
  return (
    <>
      <p id="shown">{shown}</p>
      <button id="record">Record</button>
      <button id="show" onClick={() => setShown(visits.current)}>
        Show
      </button>
      <button id="reset">Reset</button>
    </>
  );
}
=== solution
import React, { useState, useRef } from "react";
function App() {
  const visits = useRef(0);
  const [shown, setShown] = useState(0);
  return (
    <>
      <p id="shown">{shown}</p>
      <button
        id="record"
        onClick={() => {
          visits.current += 1;
        }}
      >
        Record
      </button>
      <button id="show" onClick={() => setShown(visits.current)}>
        Show
      </button>
      <button
        id="reset"
        onClick={() => {
          visits.current = 0;
          setShown(0);
        }}
      >
        Reset
      </button>
    </>
  );
}
=== tests
expr | Ref changes are explicitly displayed | (await click("#record"),await click("#record"),text("#shown")==="0") && (await click("#show"),text("#shown")==="2") && (await click("#reset"),await click("#show"),text("#shown")==="0")
