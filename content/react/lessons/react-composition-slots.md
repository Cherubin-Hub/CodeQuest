---
title: Compose UI with Named Slots
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Composition lets a container arrange content without knowing its business logic. children is the main slot; additional React-node props can define a header or actions. Avoid one giant component with dozens of boolean flags for unrelated variants. Keep the semantics of the container and the content clear.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Panel({title,children,actions}) with h2 title, div.body children and footer actions. App supplies title Profile, body Ada, and a button that toggles #saved from Unsaved to Saved.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Panel({ title, children, actions }) {
  return (
    <section>
      <h2>{title}</h2>
    </section>
  );
}
function App() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Panel
        title="Profile"
        actions={<button onClick={() => setSaved(true)}>Save</button>}
      >
        Ada
      </Panel>
      <p id="saved">{saved ? "Saved" : "Unsaved"}</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
function Panel({ title, children, actions }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="body">{children}</div>
      <footer>{actions}</footer>
    </section>
  );
}
function App() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Panel
        title="Profile"
        actions={<button onClick={() => setSaved(true)}>Save</button>}
      >
        Ada
      </Panel>
      <p id="saved">{saved ? "Saved" : "Unsaved"}</p>
    </>
  );
}
=== tests
expr | Renders all slots | text("h2")==="Profile" && text(".body")==="Ada" && text("footer")==="Save"
expr | Slotted action retains behavior | (await click("footer button"),text("#saved")==="Saved")
