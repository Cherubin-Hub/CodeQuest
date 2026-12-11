---
title: Read the Parent Form Status
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useFormStatus reads the nearest parent form’s submission status. The consuming component must be rendered inside that form; calling it in the component that creates the form does not subscribe to its own form. Use pending feedback and disabled controls to prevent duplicate submissions. Progressive enhancement with Server Functions requires framework support beyond this client lab.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
SaveButton reads useFormStatus and renders #save as Saving… and disabled while pending, otherwise Save. App accepts save(), uses an async form action that awaits save, and shows #result Saved or Failed. Catch failures. Tests hold a pending promise to inspect the button.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
const defaultSave = () => Promise.resolve();
function SaveButton() {
  return <button id="save">Save</button>;
}
function App({ save = defaultSave }) {
  const [result, setResult] = useState("Ready");
  async function action() {
    try {
      await save();
      setResult("Saved");
    } catch {
      setResult("Failed");
    }
  }
  return (
    <>
      <form action={action}>
        <SaveButton />
      </form>
      <p id="result" role="status">
        {result}
      </p>
    </>
  );
}
=== solution
import React, { useState } from "react";
import { useFormStatus } from "react-dom";
const defaultSave = () => Promise.resolve();
function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button id="save" disabled={pending}>
      {pending ? "Saving…" : "Save"}
    </button>
  );
}
function App({ save = defaultSave }) {
  const [result, setResult] = useState("Ready");
  async function action() {
    try {
      await save();
      setResult("Saved");
    } catch {
      setResult("Failed");
    }
  }
  return (
    <>
      <form action={action}>
        <SaveButton />
      </form>
      <p id="result" role="status">
        {result}
      </p>
    </>
  );
}
=== tests
expr | Button reads pending from its parent form | await (async()=>{let finish;await render(App,{save:()=>new Promise(r=>{finish=r;})});await submit();const pending=$("#save").disabled && text("#save")==="Saving…";finish();await wait(50);return pending && !$("#save").disabled && text("#save")==="Save" && text("#result")==="Saved";})()
