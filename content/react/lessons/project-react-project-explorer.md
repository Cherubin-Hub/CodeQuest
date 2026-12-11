---
title: Final Project: Project Explorer
kind: project
xp: 120
gems: 30
---
=== theory
Build a resilient read-only feature with an injected repository, validated data and in-memory navigation. The list and detail view share one source of data. Loading, retry, search, empty results and selection must work together. This sandbox project deliberately has no backend; a real delivery exercise must add a router and API integration.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Build h1 Project Explorer. App accepts load(), default resolving [{id:"a",name:"Atlas"},{id:"b",name:"Beacon"}]. Load on mount with cleanup. #status displays Loading, Ready, or Could not load. #retry reruns after failure. Validate every row has a unique nonempty string id and nonempty string name; invalid payload is failure. On success show labeled #search filtering names case-insensitively, one li with button.open per result, #empty No projects when none, and #detail with selected name after clicking Open. #back clears selection. A new load must not accept stale results. Preserve search input when entering and leaving details.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return <h1>Project Explorer</h1>;
}
=== solution
import React, { useState, useEffect } from "react";
const defaultLoad = () =>
  Promise.resolve([
    { id: "a", name: "Atlas" },
    { id: "b", name: "Beacon" },
  ]);
function validProjects(rows) {
  return (
    Array.isArray(rows) &&
    rows.every(
      (p) =>
        p &&
        typeof p.id === "string" &&
        p.id.trim() &&
        typeof p.name === "string" &&
        p.name.trim(),
    ) &&
    new Set(rows.map((p) => p.id)).size === rows.length
  );
}
function App({ load = defaultLoad }) {
  const [resource, setResource] = useState({ status: "Loading", rows: [] });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  useEffect(() => {
    let active = true;
    setResource({ status: "Loading", rows: [] });
    Promise.resolve()
      .then(() => load())
      .then((rows) => {
        if (!validProjects(rows)) throw new Error("invalid");
        if (active) setResource({ status: "Ready", rows });
      })
      .catch(() => {
        if (active) setResource({ status: "Could not load", rows: [] });
      });
    return () => {
      active = false;
    };
  }, [load, attempt]);
  const selected = resource.rows.find((p) => p.id === selectedId);
  const visible = resource.rows.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <h1>Project Explorer</h1>
      <p
        id="status"
        role={resource.status === "Could not load" ? "alert" : "status"}
      >
        {resource.status}
      </p>
      {resource.status === "Could not load" && (
        <button id="retry" onClick={() => setAttempt((n) => n + 1)}>
          Retry
        </button>
      )}
      {resource.status === "Ready" &&
        (selected ? (
          <>
            <h2 id="detail">{selected.name}</h2>
            <button id="back" onClick={() => setSelectedId(null)}>
              Back
            </button>
          </>
        ) : (
          <>
            <label htmlFor="search">Search projects</label>
            <input
              id="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {!visible.length && <p id="empty">No projects</p>}
            <ul>
              {visible.map((p) => (
                <li key={p.id}>
                  <span>{p.name}</span>
                  <button className="open" onClick={() => setSelectedId(p.id)}>
                    Open
                  </button>
                </li>
              ))}
            </ul>
          </>
        ))}
    </>
  );
}
=== tests
expr | Loads and filters projects | text("h1")==="Project Explorer" && text("#status")==="Ready" && $$("li").length===2 && (await type("#search","BEA"),$$("li").length===1 && text("li span")==="Beacon")
expr | Selection and Back preserve search | (await type("#search","Atl"),await click(".open"),text("#detail")==="Atlas") && (await click("#back"),$("#search").value==="Atl" && $$("li").length===1)
expr | Empty collection is a successful state | (await render(App,{load:()=>Promise.resolve([])}),text("#status")==="Ready" && text("#empty")==="No projects")
expr | Retries a failed load | await (async()=>{let calls=0;const load=()=>++calls===1?Promise.reject(new Error("offline")):Promise.resolve([{id:"x",name:"Recovered"}]);await render(App,{load});const failed=text("#status")==="Could not load" && $("#retry");await click("#retry");return !!failed && text("li span")==="Recovered";})()
expr | Rejects malformed responses | (await render(App,{load:()=>Promise.resolve([{id:"x",name:"One"},{id:"x",name:"Two"}])}),text("#status")==="Could not load")
expr | Shows pending state before data arrives | await (async()=>{let finish;await render(App,{load:()=>new Promise(r=>{finish=r;})});const loading=text("#status")==="Loading";finish([{id:"z",name:"Later"}]);await wait(40);return loading && text("li span")==="Later";})()
