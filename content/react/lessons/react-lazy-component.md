---
title: Load a Component Lazily
kind: theory_practice
xp: 20
gems: 5
---
=== theory
lazy expects a function returning a promise that resolves to a module with a default component export. Declare the lazy component outside rendering so its identity remains stable. Wrap it in Suspense for a loading fallback and an error boundary for rejected imports. This fixture resolves a module in memory; production code normally uses import().

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Define LazyGuide outside App with lazy(() => Promise.resolve({default:Guide})). Guide renders #guide React guide. App wraps LazyGuide in Suspense with role=status Loading guide. Do not create LazyGuide inside App.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Guide() {
  return <h2 id="guide">React guide</h2>;
}
function App() {
  return <p>Guide not connected</p>;
}
=== solution
import React, { Suspense, lazy } from "react";
function Guide() {
  return <h2 id="guide">React guide</h2>;
}
const LazyGuide = lazy(() => Promise.resolve({ default: Guide }));
function App() {
  return (
    <Suspense fallback={<p role="status">Loading guide</p>}>
      <LazyGuide />
    </Suspense>
  );
}
=== tests
expr | Lazy module eventually renders | (await wait(350),text("#guide")==="React guide")
code | Uses a Suspense fallback | /<Suspense[\s\S]*fallback=/
