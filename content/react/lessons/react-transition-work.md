---
title: Mark Nonurgent Work as a Transition
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useTransition separates urgent feedback from a nonurgent update and reports whether its Action is pending. It does not make expensive synchronous JavaScript faster or move it to another thread. Keep text-input updates urgent; use transitions for work that can yield or wait. Catch failures inside asynchronous Actions.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts load resolving a label, default Ready. #load calls startTransition with an async function awaiting load, then updates #result. #pending shows Working during the Action and Idle afterward. Handle rejection by showing Failed. Initial result is Nothing loaded.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useTransition } from "react";
const defaultLoad = () => Promise.resolve("Ready");
function App({ load = defaultLoad }) {
  const [result, setResult] = useState("Nothing loaded");
  const [pending, startTransition] = useTransition();
  return (
    <>
      <button id="load">Load</button>
      <p id="pending">{pending ? "Working" : "Idle"}</p>
      <p id="result">{result}</p>
    </>
  );
}
=== solution
import React, { useState, useTransition } from "react";
const defaultLoad = () => Promise.resolve("Ready");
function App({ load = defaultLoad }) {
  const [result, setResult] = useState("Nothing loaded");
  const [pending, startTransition] = useTransition();
  function run() {
    startTransition(async () => {
      try {
        const value = await load();
        startTransition(() => setResult(value));
      } catch {
        startTransition(() => setResult("Failed"));
      }
    });
  }
  return (
    <>
      <button id="load" disabled={pending} onClick={run}>
        Load
      </button>
      <p id="pending" role="status">
        {pending ? "Working" : "Idle"}
      </p>
      <p id="result">{result}</p>
    </>
  );
}
=== tests
expr | Shows pending until the Action settles | await (async()=>{let finish;await render(App,{load:()=>new Promise(r=>{finish=r;})});await click("#load");const pending=text("#pending")==="Working";finish("Complete");await wait(50);return pending && text("#result")==="Complete" && text("#pending")==="Idle";})()
expr | Handles Action rejection | (await render(App,{load:()=>Promise.reject(new Error("offline"))}),await click("#load"),await wait(30),text("#result")==="Failed")
