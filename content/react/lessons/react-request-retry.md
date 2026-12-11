---
title: Recover from Request Failures
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A rejected request should become an actionable error state. Catch errors inside the event handler, clear previous errors on a new attempt, and restore enabled controls. Do not expose raw infrastructure errors that may contain sensitive details. A Retry button can reuse the same operation.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts load defaulting to Promise.resolve("Done"). #load calls it; #status starts Ready, changes to Loading, then displays its resolved string. Rejection displays Could not load in role alert and leaves #load enabled for retry.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultLoad = () => Promise.resolve("Done");
function App({ load = defaultLoad }) {
  return (
    <>
      <button id="load">Load / Retry</button>
      <p id="status">Ready</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
const defaultLoad = () => Promise.resolve("Done");
function App({ load = defaultLoad }) {
  const [status, setStatus] = useState("Ready");
  const [error, setError] = useState(false);
  async function start() {
    setError(false);
    setStatus("Loading");
    try {
      setStatus(await load());
    } catch {
      setStatus("Could not load");
      setError(true);
    }
  }
  return (
    <>
      <button id="load" disabled={status === "Loading"} onClick={start}>
        Load / Retry
      </button>
      <p id="status" role={error ? "alert" : "status"}>
        {status}
      </p>
    </>
  );
}
=== tests
expr | Catches failures and permits retry | await (async()=>{let calls=0;await render(App,{load:()=>++calls===1?Promise.reject(new Error("offline")):Promise.resolve("Recovered")});await click("#load");const failed=text("#status")==="Could not load" && $("#status").getAttribute("role")==="alert" && !$("#load").disabled;await click("#load");return failed && text("#status")==="Recovered";})()
