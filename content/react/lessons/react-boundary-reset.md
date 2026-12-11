---
title: Reset a Failed Subtree
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Recovery needs an explicit retry policy. Resetting a boundary with a new key recreates both its error state and the failed child. Retry only after the cause can change; remounting an unchanged broken component just fails again. Keep the recovery action outside the broken subtree.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Use the supplied Boundary. App initially renders Widget with fail=true inside it and shows Widget unavailable. #recover sets fail=false and increments an attempt key on Boundary. The recovered Widget renders #widget Ready.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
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
      <p role="alert">Widget unavailable</p>
    ) : (
      this.props.children
    );
  }
}
function Widget({ fail }) {
  if (fail) throw new Error("broken");
  return <p id="widget">Ready</p>;
}
function App() {
  const [fail, setFail] = useState(true);
  return (
    <>
      <button id="recover" onClick={() => setFail(false)}>
        Recover
      </button>
      <Boundary>
        <Widget fail={fail} />
      </Boundary>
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
      <p role="alert">Widget unavailable</p>
    ) : (
      this.props.children
    );
  }
}
function Widget({ fail }) {
  if (fail) throw new Error("broken");
  return <p id="widget">Ready</p>;
}
function App() {
  const [fail, setFail] = useState(true);
  const [attempt, setAttempt] = useState(0);
  return (
    <>
      <button
        id="recover"
        onClick={() => {
          setFail(false);
          setAttempt((n) => n + 1);
        }}
      >
        Recover
      </button>
      <Boundary key={attempt}>
        <Widget fail={fail} />
      </Boundary>
    </>
  );
}
=== tests
expr | Explicit recovery remounts failed subtree | text("[role=alert]")==="Widget unavailable" && (await click("#recover"),text("#widget")==="Ready" && $("[role=alert]")===null)
