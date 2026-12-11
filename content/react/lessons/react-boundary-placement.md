---
title: Mastery — Isolate Independent Widgets
kind: mastery
xp: 45
gems: 10
---
=== theory
One boundary around an entire dashboard replaces every widget when one fails. Place boundaries around independently recoverable features so unaffected work remains available. Too many tiny boundaries can obscure ownership; choose units users can understand and recover.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Boundary with fallback role=alert Unavailable. App h1 is Team dashboard. Wrap Broken and Counter in separate boundaries. Broken throws during render; Counter has #count initially 0 and #inc. The counter must keep working while the other widget shows fallback.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Broken() {
  throw new Error("offline widget");
}
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => setCount((n) => n + 1)}>
        Add
      </button>
    </>
  );
}
function App() {
  return (
    <>
      <h1>Team dashboard</h1>
      <Broken />
      <Counter />
    </>
  );
}
=== solution
import React, { useState, Component } from "react";
class Boundary extends Component {
  constructor(p) {
    super(p);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">Unavailable</p>
    ) : (
      this.props.children
    );
  }
}
function Broken() {
  throw new Error("offline widget");
}
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => setCount((n) => n + 1)}>
        Add
      </button>
    </>
  );
}
function App() {
  return (
    <>
      <h1>Team dashboard</h1>
      <Boundary>
        <Broken />
      </Boundary>
      <Boundary>
        <Counter />
      </Boundary>
    </>
  );
}
=== tests
expr | Healthy feature remains interactive | text("h1")==="Team dashboard" && text("[role=alert]")==="Unavailable" && (await click("#inc"),text("#count")==="1")
