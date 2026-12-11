---
title: Treat Permission UI as Presentation
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Hiding a button is useful UI policy but cannot enforce authorization. A trusted server must authenticate each mutation and check ownership or permissions there. The browser should present server-denied actions clearly. Do not optimistically claim an operation succeeded merely because the button was visible.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
DeleteControl({canDelete,remove}) hides #delete when permission is false. When true, #delete awaits remove() and displays #status Deleted on success or Not permitted if it rejects. App supplies permission true and a resolved default remove. Catch rejection even when canDelete is true.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultRemove = () => Promise.resolve();
function DeleteControl({ canDelete, remove }) {
  return <button id="delete">Delete</button>;
}
function App() {
  return <DeleteControl canDelete={true} remove={defaultRemove} />;
}
=== solution
import React, { useState } from "react";
const defaultRemove = () => Promise.resolve();
function DeleteControl({ canDelete, remove }) {
  const [status, setStatus] = useState("");
  async function run() {
    try {
      await remove();
      setStatus("Deleted");
    } catch {
      setStatus("Not permitted");
    }
  }
  return (
    <>
      {canDelete && (
        <button id="delete" onClick={run}>
          Delete
        </button>
      )}
      <p id="status" role="status">
        {status}
      </p>
    </>
  );
}
function App() {
  return <DeleteControl canDelete={true} remove={defaultRemove} />;
}
=== tests
expr | Permission controls presentation | (await render(DeleteControl,{canDelete:false,remove:()=>Promise.resolve()}),$("#delete")===null)
expr | Server denial overrides client permission | (await render(DeleteControl,{canDelete:true,remove:()=>Promise.reject(new Error("forbidden"))}),await click("#delete"),text("#status")==="Not permitted")
expr | Successful action is confirmed | (await click("#delete"),text("#status")==="Deleted")
