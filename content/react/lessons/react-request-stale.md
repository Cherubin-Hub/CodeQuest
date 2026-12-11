---
title: Ignore Outdated Responses
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Requests can finish out of order. An effect cleanup can mark its own request inactive so an old response cannot overwrite the latest selection. This does not cancel the network request; it prevents stale writes. Keep this guard even when cancellation is available, since not every operation honors a signal.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Profile({id,load}) loads on [id,load] changes and displays #name. Implement an active flag with cleanup. App switches id a to b through #switch. When b resolves before a, the final name must stay the b result. Default loader resolves the id in uppercase.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useEffect } from "react";
const defaultLoad = (id) => Promise.resolve(id.toUpperCase());
function Profile({ id, load }) {
  const [name, setName] = useState("Loading");
  useEffect(() => {
    setName("Loading");
    load(id).then(setName, () => {});
  }, [id, load]);
  return <p id="name">{name}</p>;
}
function App({ load = defaultLoad }) {
  const [id, setId] = useState("a");
  return (
    <>
      <Profile id={id} load={load} />
      <button id="switch" onClick={() => setId("b")}>
        Switch
      </button>
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
const defaultLoad = (id) => Promise.resolve(id.toUpperCase());
function Profile({ id, load }) {
  const [name, setName] = useState("Loading");
  useEffect(() => {
    let active = true;
    setName("Loading");
    load(id).then(
      (value) => {
        if (active) setName(value);
      },
      () => {
        if (active) setName("Could not load");
      },
    );
    return () => {
      active = false;
    };
  }, [id, load]);
  return <p id="name">{name}</p>;
}
function App({ load = defaultLoad }) {
  const [id, setId] = useState("a");
  return (
    <>
      <Profile id={id} load={load} />
      <button id="switch" onClick={() => setId("b")}>
        Switch
      </button>
    </>
  );
}
=== tests
expr | Outdated response cannot overwrite current data | await (async()=>{const finish={};await render(App,{load:id=>new Promise(r=>{finish[id]=r;})});await click("#switch");finish.b("Beta");await wait(30);finish.a("Alpha");await wait(30);return text("#name")==="Beta";})()
expr | Rejection has a visible outcome | (await render(App,{load:()=>Promise.reject(new Error("offline"))}),text("#name")==="Could not load")
