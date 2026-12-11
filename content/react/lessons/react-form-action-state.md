---
title: Return Validation Results from an Action
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useActionState connects an Action result to rendered state and exposes pending work. A form action receives FormData; useActionState adds the previous state as the first argument. Expected validation errors should be returned as data. This is a client Action lab with an injected save function, not a Server Function or server authorization check.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts save(name), default resolving immediately. Use useActionState with initial message Ready. A form action validates a named input name, trimming its value. Blank input returns Enter a name without saving; success awaits save(name) and returns Saved NAME; rejection returns Save failed. Render #message in role=status, and disable the submit button while pending. Label the #name input.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultSave = () => Promise.resolve();
function App({ save = defaultSave }) {
  return (
    <>
      <form>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" />
        <button>Save</button>
      </form>
      <p id="message">Ready</p>
    </>
  );
}
=== solution
import React, { useActionState } from "react";
const defaultSave = () => Promise.resolve();
function App({ save = defaultSave }) {
  const [message, action, pending] = useActionState(
    async (previous, formData) => {
      const name = String(formData.get("name") || "").trim();
      if (!name) return "Enter a name";
      try {
        await save(name);
        return "Saved " + name;
      } catch {
        return "Save failed";
      }
    },
    "Ready",
  );
  return (
    <>
      <form action={action}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" />
        <button disabled={pending}>Save</button>
      </form>
      <p id="message" role="status">
        {message}
      </p>
    </>
  );
}
=== tests
expr | Returns validation errors as state | (await submit(),await wait(40),text("#message")==="Enter a name")
expr | Action receives trimmed form data | await (async()=>{const names=[];await render(App,{save:name=>{names.push(name);return Promise.resolve();}});await type("#name"," Ada ");await submit();await wait(40);return names[0]==="Ada" && text("#message")==="Saved Ada";})()
expr | Rejected save is recoverable | (await render(App,{save:()=>Promise.reject(new Error("offline"))}),await type("#name","Lin"),await submit(),await wait(40),text("#message")==="Save failed")
