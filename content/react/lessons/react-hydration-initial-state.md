---
title: Render from a Deterministic Initial Snapshot
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Hydration expects the initial client render to match the server HTML. Reading Date.now, random values, a browser-only preference or locale-dependent formatting during initial rendering can create mismatches. Pass a serialized initial snapshot and use it for the first render; synchronize browser-only state later when needed. Actual hydration must be tested in a framework app.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Clock({initialIso}) renders a time element with dateTime equal to initialIso and text equal to its UTC HH:MM prefix from ISO. Use only the provided value, not the current time or browser locale. App passes 2026-12-11T09:30:00.000Z. Invalid dates render Time unavailable with no time element.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Clock({ initialIso }) {
  return <time>{new Date().toLocaleTimeString()}</time>;
}
function App() {
  return <Clock initialIso="2026-12-11T09:30:00.000Z" />;
}
=== solution
import React from "react";
function Clock({ initialIso }) {
  const date = new Date(initialIso);
  if (Number.isNaN(date.getTime())) return <p>Time unavailable</p>;
  return <time dateTime={initialIso}>{date.toISOString().slice(11, 16)}</time>;
}
function App() {
  return <Clock initialIso="2026-12-11T09:30:00.000Z" />;
}
=== tests
expr | Uses the serialized initial value | text("time")==="09:30" && $("time").getAttribute("datetime")==="2026-12-11T09:30:00.000Z"
expr | Handles another snapshot and invalid input | (await render(Clock,{initialIso:"2026-01-01T23:05:00.000Z"}),text("time")==="23:05") && (await render(Clock,{initialIso:"invalid"}),$("time")===null && text()==="Time unavailable")
