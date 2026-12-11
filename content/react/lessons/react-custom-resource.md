---
title: Mastery — Reusable Resource Hook
kind: mastery
xp: 45
gems: 10
---
=== theory
A custom data hook should expose a small state contract and own its request lifetime. The component then describes loading, empty, success, and failure without duplicating orchestration. Real applications also need a deliberate caching, invalidation, authentication, and request-deduplication strategy; this hook intentionally has no shared cache.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement useResource(load) returning {status,data}, initially loading/null. Resolve to success/value, reject to error/null, and ignore settlements after cleanup. App accepts a stable load function and renders #status plus #data when successful. Reuse this hook in another component during manual practice.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultLoad = () => Promise.resolve("Guide");
function useResource(load) {
  return { status: "loading", data: null };
}
function App({ load = defaultLoad }) {
  const resource = useResource(load);
  return (
    <>
      <p id="status">{resource.status}</p>
      {resource.status === "success" && <p id="data">{resource.data}</p>}
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
const defaultLoad = () => Promise.resolve("Guide");
function useResource(load) {
  const [resource, setResource] = useState({ status: "loading", data: null });
  useEffect(() => {
    let active = true;
    setResource({ status: "loading", data: null });
    load().then(
      (data) => {
        if (active) setResource({ status: "success", data });
      },
      () => {
        if (active) setResource({ status: "error", data: null });
      },
    );
    return () => {
      active = false;
    };
  }, [load]);
  return resource;
}
function App({ load = defaultLoad }) {
  const resource = useResource(load);
  return (
    <>
      <p id="status">{resource.status}</p>
      {resource.status === "success" && <p id="data">{resource.data}</p>}
    </>
  );
}
=== tests
expr | Exposes successful resource | text("#status")==="success" && text("#data")==="Guide"
expr | Exposes failure without stale data | (await render(App,{load:()=>Promise.reject(new Error("offline"))}),text("#status")==="error" && $("#data")===null)
expr | Waits for pending resource | await (async()=>{let finish;await render(App,{load:()=>new Promise(r=>{finish=r;})});const pending=text("#status")==="loading";finish("Resolved");await wait(30);return pending && text("#data")==="Resolved";})()
