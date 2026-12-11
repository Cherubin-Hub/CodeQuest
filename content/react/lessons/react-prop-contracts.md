---
title: Validate Data at the Boundary
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Type annotations do not validate a JSON response at runtime. Validate untrusted data before passing it into components so the view can rely on a small contract. Decide whether invalid data rejects the whole response or is skipped; silently mixing policies leads to difficult bugs.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement parsePeople(value): return a new array of {id,name} if value is an array and every row has a nonempty string id and nonempty trimmed string name, with unique ids. Trim names; reject invalid input with null. App displays Valid or Invalid in #result for a supplied value prop.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function parsePeople(value) {
  return [];
}
function App({ value = [{ id: "a", name: "Ada" }] }) {
  return <p id="result">{parsePeople(value) ? "Valid" : "Invalid"}</p>;
}
=== solution
import React from "react";
function parsePeople(value) {
  if (!Array.isArray(value)) return null;
  const ids = new Set();
  const rows = [];
  for (const row of value) {
    if (
      !row ||
      typeof row.id !== "string" ||
      !row.id.trim() ||
      typeof row.name !== "string" ||
      !row.name.trim() ||
      ids.has(row.id)
    )
      return null;
    ids.add(row.id);
    rows.push({ id: row.id, name: row.name.trim() });
  }
  return rows;
}
function App({ value = [{ id: "a", name: "Ada" }] }) {
  return <p id="result">{parsePeople(value) ? "Valid" : "Invalid"}</p>;
}
=== tests
expr | Accepts empty and valid arrays without mutation | (()=>{const row={id:"a",name:" Ada "};return parsePeople([]).length===0 && parsePeople([row])[0].name==="Ada" && row.name===" Ada ";})()
expr | Rejects malformed and duplicate data | [null,{},[{id:1,name:"A"}],[{id:"a",name:" "}],[{id:"a",name:"A"},{id:"a",name:"B"}]].every(v=>parsePeople(v)===null)
expr | UI explains invalid data | (await render(App,{value:{bad:true}}),text("#result")==="Invalid")
