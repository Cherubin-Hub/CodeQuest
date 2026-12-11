---
title: Require Concrete Delivery Evidence
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A passing browser exercise is not a deployed application. A release should have reproducible setup, checked types/lint/build, meaningful unit/component/browser tests, keyboard and failure-path review, safe configuration, and a rollback plan. These checks are evidence requirements, not a guarantee of security or job readiness. Practice the actual commands and collect artifacts in your own repository.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement releaseReadiness(report): required keys are install,types,lint,unit,component,browser,build,accessibility,security,rollback. Return {ready,missing}; missing lists keys whose value is not exactly true, in that order. App shows Ready only when all evidence is present. After this lab, complete the independent delivery review in the final Team Workspace project; the code check cannot verify your real deployment.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function releaseReadiness(report) {
  return { ready: true, missing: [] };
}
function App() {
  return <p id="release">{releaseReadiness({}).ready ? "Ready" : "Blocked"}</p>;
}
=== solution
import React from "react";
function releaseReadiness(report) {
  const required = [
    "install",
    "types",
    "lint",
    "unit",
    "component",
    "browser",
    "build",
    "accessibility",
    "security",
    "rollback",
  ];
  const missing = required.filter((key) => report?.[key] !== true);
  return { ready: missing.length === 0, missing };
}
function App() {
  return <p id="release">{releaseReadiness({}).ready ? "Ready" : "Blocked"}</p>;
}
=== tests
expr | No evidence cannot pass | releaseReadiness({}).ready===false && releaseReadiness({}).missing.length===10 && text("#release")==="Blocked"
expr | Requires every explicit evidence value | (()=>{const keys=["install","types","lint","unit","component","browser","build","accessibility","security","rollback"];const report=Object.fromEntries(keys.map(k=>[k,true]));const ready=releaseReadiness(report).ready;report.browser="passed";const blocked=releaseReadiness(report);return ready && !blocked.ready && blocked.missing.join(",")==="browser";})()
