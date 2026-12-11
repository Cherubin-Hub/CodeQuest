---
title: Isolate Render Failures
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An error boundary catches rendering errors in its descendant tree and can show a fallback instead of removing the whole interface. A class with static getDerivedStateFromError can provide this behavior; production libraries often supply a reusable boundary. Boundaries do not catch ordinary event-handler errors or arbitrary rejected promises.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Boundary with getDerivedStateFromError and state.failed. On child render failure show role=alert with Widget unavailable. App renders a stable h1 Dashboard and a Broken child inside Boundary. The heading must survive.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { Component } from "react";
class Boundary extends Component {
  render() {
    return this.props.children;
  }
}
function Broken() {
  throw new Error("widget broke");
}
function App() {
  return (
    <>
      <h1>Dashboard</h1>
      <Boundary>
        <Broken />
      </Boundary>
    </>
  );
}
=== solution
import React, { Component } from "react";
class Boundary extends Component {
  constructor(props) {
    super(props);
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
function Broken() {
  throw new Error("widget broke");
}
function App() {
  return (
    <>
      <h1>Dashboard</h1>
      <Boundary>
        <Broken />
      </Boundary>
    </>
  );
}
=== tests
expr | Keeps the surrounding interface usable | text("h1")==="Dashboard" && text("[role=alert]")==="Widget unavailable"
