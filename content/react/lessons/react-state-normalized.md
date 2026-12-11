---
title: Store Selection by ID
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Storing both an array of records and a selected record object duplicates data. An edit to the array can leave the selection stale. Store selectedId instead, derive the selected object with find, and handle missing ids. This is a small normalization step, not a reason to build a global store for every input.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Start with [{id:"a",name:"Ada"},{id:"b",name:"Lin"}], selectedId "a". #selected shows the selected name. #rename changes Ada to Ada Lovelace in the array; selection must update immediately. #remove deletes the selected record and shows Nothing selected.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return <p id="selected">Ada</p>;
}
=== solution
import React, { useState } from "react";
function App() {
  const [people, setPeople] = useState([
    { id: "a", name: "Ada" },
    { id: "b", name: "Lin" },
  ]);
  const [selectedId] = useState("a");
  const selected = people.find((p) => p.id === selectedId);
  return (
    <>
      <p id="selected">{selected?.name ?? "Nothing selected"}</p>
      <button
        id="rename"
        onClick={() =>
          setPeople((ps) =>
            ps.map((p) => (p.id === "a" ? { ...p, name: "Ada Lovelace" } : p)),
          )
        }
      >
        Rename
      </button>
      <button
        id="remove"
        onClick={() => setPeople((ps) => ps.filter((p) => p.id !== selectedId))}
      >
        Remove
      </button>
    </>
  );
}
=== tests
expr | Selection follows edits | (await click("#rename"),text("#selected")==="Ada Lovelace")
expr | Missing selection is safe | (await click("#remove"),text("#selected")==="Nothing selected")
