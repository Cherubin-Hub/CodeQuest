---
title: Generate IDs for Reusable Fields
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Hardcoded input ids collide when a field component is rendered twice. useId creates a stable identifier for accessibility relationships. Use that id for htmlFor and aria-describedby. Do not use useId to generate list keys; list identity must come from the data.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Field({label}) must call useId, render a label associated with its input and connect a help paragraph reading Required through aria-describedby. App renders Name and Email fields; all ids must be unique.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Field({ label }) {
  return (
    <>
      <label htmlFor="field">{label}</label>
      <input id="field" />
      <p>Required</p>
    </>
  );
}
function App() {
  return (
    <>
      <Field label="Name" />
      <Field label="Email" />
    </>
  );
}
=== solution
import React, { useId } from "react";
function Field({ label }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={id + "-help"} />
      <p id={id + "-help"}>Required</p>
    </div>
  );
}
function App() {
  return (
    <>
      <Field label="Name" />
      <Field label="Email" />
    </>
  );
}
=== tests
expr | Field ids do not collide | $$("input").length===2 && $("input").id!==$$("input")[1].id
expr | Labels and descriptions target their own input | $$("input").every(el=>{const label=$$("label").find(l=>l.htmlFor===el.id);const help=root.ownerDocument.getElementById(el.getAttribute("aria-describedby"));return label && help?.textContent==="Required";})
