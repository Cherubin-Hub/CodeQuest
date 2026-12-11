---
title: Test a Component Through Its Public Contract
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Component tests should observe output and user actions instead of private hook state. A controlled component can be rendered with a callback spy to verify requested changes. Keep the parent integration test too: a callback can fire correctly while the parent ignores it.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Quantity({value,onChange}) with #value output, #increase requesting value+1, and #decrease requesting max(0,value-1). Disable decrease at zero. App controls value initially 1. Do not keep a second quantity state inside Quantity.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Quantity({ value, onChange }) {
  return (
    <>
      <output id="value">{value}</output>
      <button id="increase">Increase</button>
      <button id="decrease">Decrease</button>
    </>
  );
}
function App() {
  const [value, setValue] = useState(1);
  return <Quantity value={value} onChange={setValue} />;
}
=== solution
import React, { useState } from "react";
function Quantity({ value, onChange }) {
  return (
    <>
      <output id="value">{value}</output>
      <button id="increase" onClick={() => onChange(value + 1)}>
        Increase
      </button>
      <button
        id="decrease"
        disabled={value === 0}
        onClick={() => onChange(Math.max(0, value - 1))}
      >
        Decrease
      </button>
    </>
  );
}
function App() {
  const [value, setValue] = useState(1);
  return <Quantity value={value} onChange={setValue} />;
}
=== tests
expr | Callback reports requested next value | await (async()=>{const calls=[];await render(Quantity,{value:4,onChange:n=>calls.push(n)});await click("#increase");await click("#decrease");return calls.join(",")==="5,3" && text("#value")==="4";})()
expr | Parent updates and enforces zero floor | (await click("#decrease"),text("#value")==="0" && $("#decrease").disabled) && (await click("#increase"),text("#value")==="1")
