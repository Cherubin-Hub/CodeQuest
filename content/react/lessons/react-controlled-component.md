---
title: Design a Controlled Component
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A controlled component receives its current value and reports requested changes. Its parent owns the state. This gives multiple views one source of truth and makes the component easy to test with injected callbacks. Do not copy the value prop into another state variable just to keep it synchronized.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Rating({value,onChange}) as #rating output and #plus button requesting value+1. App owns value initially 2 and renders Rating. Rating must work with supplied props without its own state.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Rating({ value, onChange }) {
  return (
    <>
      <output id="rating">{value}</output>
      <button id="plus">Increase</button>
    </>
  );
}
function App() {
  const [rating, setRating] = useState(2);
  return <Rating value={rating} onChange={setRating} />;
}
=== solution
import React, { useState } from "react";
function Rating({ value, onChange }) {
  return (
    <>
      <output id="rating">{value}</output>
      <button id="plus" onClick={() => onChange(value + 1)}>
        Increase
      </button>
    </>
  );
}
function App() {
  const [rating, setRating] = useState(2);
  return <Rating value={rating} onChange={setRating} />;
}
=== tests
expr | Parent owns the value | text("#rating")==="2" && (await click("#plus"),text("#rating")==="3")
expr | Reports changes through callback | await (async()=>{const calls=[];await render(Rating,{value:7,onChange:n=>calls.push(n)});await click("#plus");return calls[0]===8 && text("#rating")==="7";})()
