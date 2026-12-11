---
title: Build a Semantic Disclosure
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A disclosure shows or hides supporting content. A native button provides keyboard activation. aria-expanded communicates the state and aria-controls identifies the controlled region. This pattern is simpler than a full tab or dialog widget and should not claim those roles.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Disclosure starts closed. #toggle is a button labeled Details with aria-expanded=false and aria-controls=details. Clicking reveals #details reading Delivery takes two days and sets expanded=true; clicking again hides it. App renders Disclosure.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Disclosure() {
  return <button id="toggle">Details</button>;
}
function App() {
  return <Disclosure />;
}
=== solution
import React, { useState } from "react";
function Disclosure() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        id="toggle"
        aria-expanded={open}
        aria-controls="details"
        onClick={() => setOpen((v) => !v)}
      >
        Details
      </button>
      {open && <p id="details">Delivery takes two days</p>}
    </>
  );
}
function App() {
  return <Disclosure />;
}
=== tests
expr | Communicates state and target | $("#toggle").tagName==="BUTTON" && $("#toggle").getAttribute("aria-expanded")==="false" && $("#toggle").getAttribute("aria-controls")==="details"
expr | Opens and closes | (await click("#toggle"),text("#details")==="Delivery takes two days" && $("#toggle").getAttribute("aria-expanded")==="true") && (await click("#toggle"),$("#details")===null)
