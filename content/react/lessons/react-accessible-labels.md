---
title: Labels and Native Controls
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An input needs an accessible name. A visible label with htmlFor equal to the input id lets pointer users click the label and lets assistive technology announce its purpose. Placeholder text disappears and is not a substitute for a label. Use native buttons for actions so keyboard activation works without rebuilding button behavior.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Render a controlled #name input labeled Your name, a #greeting paragraph that initially says Hello, guest and changes to Hello, Ada when Ada is typed, and a native button #clear that clears the value. Associate the label using htmlFor.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [name, setName] = useState("");
  return (
    <>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <p id="greeting">Hello, guest</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
function App() {
  const [name, setName] = useState("");
  return (
    <>
      <label htmlFor="name">Your name</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} />
      <p id="greeting">Hello, {name || "guest"}</p>
      <button id="clear" onClick={() => setName("")}>
        Clear
      </button>
    </>
  );
}
=== tests
expr | Input has a visible associated label | $("label").htmlFor==="name" && text("label")==="Your name"
expr | Typing and clearing work | text("#greeting")==="Hello, guest" && (await type("#name","Ada"),text("#greeting")==="Hello, Ada") && (await click("#clear"),$("#name").value==="" && $("#clear").tagName==="BUTTON")
