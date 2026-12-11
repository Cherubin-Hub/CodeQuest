---
title: Focus the Invalid Field
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A validation summary explains what went wrong, while focus helps keyboard users reach the correction. Refs give an imperative handle to the actual input. Only move focus in response to a meaningful action, such as submitting an invalid form; do not steal it on every render.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
A form has #name, #error, and a Save button. On blank submission prevent navigation, show Enter a name and focus #name. On valid input clear the error and show #status Saved. Give the input a visible associated label.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [name, setName] = useState("");
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="name">Name</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <button>Save</button>
    </form>
  );
}
=== solution
import React, { useState, useRef } from "react";
function App() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const input = useRef(null);
  function save(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Enter a name");
      setSaved(false);
      input.current.focus();
    } else {
      setError("");
      setSaved(true);
    }
  }
  return (
    <form onSubmit={save}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        ref={input}
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-describedby={error ? "error" : undefined}
      />
      {error && (
        <p id="error" role="alert">
          {error}
        </p>
      )}
      <button>Save</button>
      <p id="status" role="status">
        {saved ? "Saved" : ""}
      </p>
    </form>
  );
}
=== tests
expr | Invalid submission focuses the input | (await submit(),text("#error")==="Enter a name" && root.ownerDocument.activeElement===$("#name"))
expr | Correction succeeds | (await submit(),await type("#name","Ada"),await submit(),$("#error")===null && text("#status")==="Saved")
