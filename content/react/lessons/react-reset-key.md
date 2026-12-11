---
title: Reset State with Identity
kind: theory_practice
xp: 20
gems: 5
---
=== theory
React preserves state when the same component stays at the same position in the tree. Changing its key tells React it represents a different identity and resets its subtree. This is useful when switching between draft owners. Do not synchronize a draft reset with an effect when the entire editor should be recreated.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App switches between Ada and Lin using #switch. Editor has a controlled #draft initialized empty. Entering a draft for Ada then switching to Lin must clear it. Render Editor with key={person}; keep Editor defined outside App.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Editor() {
  const [draft, setDraft] = useState("");
  return (
    <input
      id="draft"
      aria-label="Draft"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
    />
  );
}
function App() {
  const [person, setPerson] = useState("Ada");
  return (
    <>
      <p id="person">{person}</p>
      <button
        id="switch"
        onClick={() => setPerson((p) => (p === "Ada" ? "Lin" : "Ada"))}
      >
        Switch
      </button>
      <Editor />
    </>
  );
}
=== solution
import React, { useState } from "react";
function Editor() {
  const [draft, setDraft] = useState("");
  return (
    <input
      id="draft"
      aria-label="Draft"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
    />
  );
}
function App() {
  const [person, setPerson] = useState("Ada");
  return (
    <>
      <p id="person">{person}</p>
      <button
        id="switch"
        onClick={() => setPerson((p) => (p === "Ada" ? "Lin" : "Ada"))}
      >
        Switch
      </button>
      <Editor key={person} />
    </>
  );
}
=== tests
expr | Draft belongs to selected identity | (await type("#draft","Private draft"),await click("#switch"),text("#person")==="Lin" && $("#draft").value==="")
