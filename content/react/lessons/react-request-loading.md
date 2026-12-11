---
title: Show a Loading State
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An asynchronous operation needs visible progress. Represent idle, loading, and success explicitly; disable a duplicate action while it runs. This lab injects a loader instead of using live network access. In production, a framework or data library may own caching and fetching; the same visible states still matter.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts load, defaulting to a promise resolving ["Ada","Lin"]. #load starts it, is disabled while pending, and #status shows Loading. Success shows Loaded and renders names in li elements. Use an async click handler.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultLoad = () => Promise.resolve(["Ada", "Lin"]);
function App({ load = defaultLoad }) {
  return <button id="load">Load</button>;
}
=== solution
import React, { useState } from "react";
const defaultLoad = () => Promise.resolve(["Ada", "Lin"]);
function App({ load = defaultLoad }) {
  const [status, setStatus] = useState("Ready");
  const [people, setPeople] = useState([]);
  async function start() {
    setStatus("Loading");
    const rows = await load();
    setPeople(rows);
    setStatus("Loaded");
  }
  return (
    <>
      <button id="load" disabled={status === "Loading"} onClick={start}>
        Load
      </button>
      <p id="status" role="status">
        {status}
      </p>
      <ul>
        {people.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </>
  );
}
=== tests
expr | Success renders data | (await click("#load"),text("#status")==="Loaded" && $$("li").length===2)
expr | Pending work is visible | await (async()=>{let finish;await render(App,{load:()=>new Promise(r=>{finish=r;})});await click("#load");const pending=text("#status")==="Loading" && $("#load").disabled;finish(["Mira"]);await wait(30);return pending && text("li")==="Mira" && !$("#load").disabled;})()
