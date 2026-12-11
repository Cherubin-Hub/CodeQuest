---
title: Catch Failures Where They Happen
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An async event handler runs outside the rendering work an error boundary catches. Catch expected request failures inside the handler, present a safe message, and retain enough state for retry. An error boundary is still useful for unexpected render failures elsewhere.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
SavePanel({save}) has #save and #status initially Ready. Await save() inside try/catch: show Saving during work, Saved on success, or Save failed in role alert. Disable #save while saving. App injects a successful default save.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultSave = () => Promise.resolve();
function SavePanel({ save }) {
  return (
    <>
      <button id="save">Save</button>
      <p id="status">Ready</p>
    </>
  );
}
function App() {
  return <SavePanel save={defaultSave} />;
}
=== solution
import React, { useState } from "react";
const defaultSave = () => Promise.resolve();
function SavePanel({ save }) {
  const [status, setStatus] = useState("Ready");
  async function run() {
    setStatus("Saving");
    try {
      await save();
      setStatus("Saved");
    } catch {
      setStatus("Save failed");
    }
  }
  return (
    <>
      <button id="save" onClick={run} disabled={status === "Saving"}>
        Save
      </button>
      <p id="status" role={status === "Save failed" ? "alert" : "status"}>
        {status}
      </p>
    </>
  );
}
function App() {
  return <SavePanel save={defaultSave} />;
}
=== tests
expr | Async rejection becomes a recoverable message | (await render(SavePanel,{save:()=>Promise.reject(new Error("private stack"))}),await click("#save"),text("#status")==="Save failed" && $("#status").getAttribute("role")==="alert" && !$("#save").disabled)
expr | Successful save completes | (await click("#save"),text("#status")==="Saved")
