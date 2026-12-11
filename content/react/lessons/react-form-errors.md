---
title: Explain Invalid Form Input
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Silently ignoring invalid input makes a form look broken. Keep the entered value, explain the error in text, connect it with aria-describedby, and use aria-invalid only when invalid. A status region announces successful completion without moving focus. Client validation improves usability; a real server must validate again.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Build a name form with #name and a Save button. Blank or whitespace submission shows #error reading Enter a name, role alert, aria-invalid=true, and aria-describedby=error on the input. Valid submission trims the name, clears the error and shows #status reading Saved Ada when entered as " Ada ". Prevent page navigation.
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
import React, { useState } from "react";
function App() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  function save(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Enter a name");
      setSaved("");
      return;
    }
    setError("");
    setSaved(name.trim());
  }
  return (
    <form onSubmit={save}>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "error" : undefined}
      />
      {error && (
        <p id="error" role="alert">
          {error}
        </p>
      )}
      <button>Save</button>
      <p id="status" role="status">
        {saved ? "Saved " + saved : ""}
      </p>
    </form>
  );
}
=== tests
expr | Explains blank input accessibly | ((await submit()).defaultPrevented && text("#error")==="Enter a name" && $("#error").getAttribute("role")==="alert" && $("#name").getAttribute("aria-invalid")==="true" && $("#name").getAttribute("aria-describedby")==="error")
expr | Recovers from validation errors | (await submit(),await type("#name"," Ada "),await submit(),$("#error")===null && text("#status")==="Saved Ada" && $("#status").getAttribute("role")==="status")
