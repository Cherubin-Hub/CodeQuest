---
title: Controlled and Uncontrolled Ownership
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A reusable component can support either a value prop or an internal defaultValue, but ownership must be unambiguous. Detect controlled mode with value !== undefined so zero is not mistaken for missing input. Do not switch modes during a mounted component’s lifetime. Report requested changes through onChange in both modes.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Stepper({value,defaultValue=0,onChange=()=>{}}) renders #value and #add. In controlled mode it reports value+1 without storing a competing value. Otherwise it owns state starting at defaultValue. App renders an uncontrolled Stepper starting 2.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Stepper({ value, defaultValue = 0, onChange = () => {} }) {
  return (
    <>
      <p id="value">{value ?? defaultValue}</p>
      <button id="add">Add</button>
    </>
  );
}
function App() {
  return <Stepper defaultValue={2} />;
}
=== solution
import React, { useState } from "react";
function Stepper({ value, defaultValue = 0, onChange = () => {} }) {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  function add() {
    const next = current + 1;
    if (!controlled) setInternal(next);
    onChange(next);
  }
  return (
    <>
      <p id="value">{current}</p>
      <button id="add" onClick={add}>
        Add
      </button>
    </>
  );
}
function App() {
  return <Stepper defaultValue={2} />;
}
=== tests
expr | Uncontrolled mode owns its value | (await click("#add"),text("#value")==="3")
expr | Zero remains controlled | await (async()=>{const calls=[];await render(Stepper,{value:0,onChange:n=>calls.push(n)});await click("#add");return text("#value")==="0" && calls[0]===1;})()
