---
title: Preserve State Across Form Steps
kind: theory_practice
xp: 20
gems: 5
---
=== theory
When a step component unmounts, its own state is discarded. A multi-step form should keep durable draft data in the shared parent and pass values and callbacks down. Navigation state and draft state have different responsibilities. Validate before advancing and give Back an explicit type=button.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Build two steps owned by App: step 1 has controlled #name and #next; step 2 shows #review with the name and #back. Blank names cannot advance. Typing Ada, advancing and returning must preserve Ada in the input. #step shows 1 or 2.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return (
    <>
      <p id="step">1</p>
      <input id="name" aria-label="Name" />
      <button id="next">Next</button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function App() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  return (
    <>
      <p id="step">{step}</p>
      {step === 1 ? (
        <>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button
            id="next"
            onClick={() => {
              if (name.trim()) setStep(2);
            }}
          >
            Next
          </button>
        </>
      ) : (
        <>
          <p id="review">{name}</p>
          <button id="back" onClick={() => setStep(1)}>
            Back
          </button>
        </>
      )}
    </>
  );
}
=== tests
expr | Blocks invalid advance | (await click("#next"),text("#step")==="1")
expr | Draft survives navigation | (await type("#name","Ada"),await click("#next"),text("#review")==="Ada" && text("#step")==="2") && (await click("#back"),$("#name").value==="Ada")
