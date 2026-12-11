---
title: Inject a Repository Boundary
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Components should not need to know whether data comes from HTTP, a local fixture, or a cache. A narrow repository interface gives tests control over failures. Keep authentication and authorization at trusted server boundaries; swapping an adapter is not a security mechanism.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
People({repository}) uses repository.list() after #load and shows returned {id,name} records in li elements. Show #status Loading, Loaded or Could not load, starting Ready. App provides a default repository with Ada. Tests inject success and failure repositories.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const repository = { list: () => Promise.resolve([{ id: "a", name: "Ada" }]) };
function People({ repository }) {
  return <button id="load">Load</button>;
}
function App() {
  return <People repository={repository} />;
}
=== solution
import React, { useState } from "react";
const repository = { list: () => Promise.resolve([{ id: "a", name: "Ada" }]) };
function People({ repository }) {
  const [people, setPeople] = useState([]);
  const [status, setStatus] = useState("Ready");
  async function load() {
    setStatus("Loading");
    try {
      setPeople(await repository.list());
      setStatus("Loaded");
    } catch {
      setPeople([]);
      setStatus("Could not load");
    }
  }
  return (
    <>
      <button id="load" onClick={load} disabled={status === "Loading"}>
        Load
      </button>
      <p id="status" role="status">
        {status}
      </p>
      <ul>
        {people.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
    </>
  );
}
function App() {
  return <People repository={repository} />;
}
=== tests
expr | Uses injected repository | (await render(People,{repository:{list:()=>Promise.resolve([{id:7,name:"Lin"}])}}),await click("#load"),text("li")==="Lin" && text("#status")==="Loaded")
expr | Failure is visible | (await render(People,{repository:{list:()=>Promise.reject(new Error("offline"))}}),await click("#load"),text("#status")==="Could not load" && $$("li").length===0)
