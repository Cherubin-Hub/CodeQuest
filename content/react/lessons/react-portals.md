---
title: Place UI Outside Its DOM Parent
kind: theory_practice
xp: 20
gems: 5
---
=== theory
createPortal changes where content is placed in the DOM while preserving its React parent relationships. Events still propagate through the React tree. A portal alone is not a dialog: modal focus trapping, outside inertness, accessible naming and focus restoration require additional design. This lesson builds a nonmodal notification.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Notice({message,onClose}) portals an aside #notice with role=status and a #dismiss button into document.body. App #show opens Saved; dismiss removes it. Portal content must be outside #root and leave no notice after closing.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Notice({ message, onClose }) {
  return null;
}
function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button id="show" onClick={() => setShow(true)}>
        Show notice
      </button>
      {show && <Notice message="Saved" onClose={() => setShow(false)} />}
    </>
  );
}
=== solution
import React, { useState } from "react";
import { createPortal } from "react-dom";
function Notice({ message, onClose }) {
  return createPortal(
    <aside id="notice" role="status">
      <span>{message}</span>
      <button id="dismiss" onClick={onClose}>
        Dismiss
      </button>
    </aside>,
    document.body,
  );
}
function App() {
  const [show, setShow] = useState(false);
  return (
    <>
      <button id="show" onClick={() => setShow(true)}>
        Show notice
      </button>
      {show && <Notice message="Saved" onClose={() => setShow(false)} />}
    </>
  );
}
=== tests
expr | Notification is in a portal and can be dismissed | (await click("#show"),$("#notice")!==null && !root.contains($("#notice")) && text("#notice span")==="Saved") && (await click("#dismiss"),$("#notice")===null)
