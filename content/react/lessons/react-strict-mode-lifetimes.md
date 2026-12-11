---
title: Verify Lifetimes under Strict Mode
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Strict Mode performs additional development checks that help reveal impure rendering and missing cleanup. Do not silence these checks by using a ref to skip effect setup. Design setup and cleanup as a reversible pair. Check resource balance, not an exact development render count, because scheduling details can change.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Session({subscribe}) calls subscribe() in an effect and returns its disposer. App wraps Session in StrictMode and #toggle mounts/unmounts it. Tests inject a resource counter: active must be 1 while mounted and 0 after hiding, even through repeated setup. Do not use a run-once guard.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useEffect, StrictMode } from "react";
const defaultSubscribe = () => () => {};
function Session({ subscribe }) {
  useEffect(() => {
    subscribe();
  }, [subscribe]);
  return <p>Connected</p>;
}
function App({ subscribe = defaultSubscribe }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      <StrictMode>{show && <Session subscribe={subscribe} />}</StrictMode>
    </>
  );
}
=== solution
import React, { useState, useEffect, StrictMode } from "react";
const defaultSubscribe = () => () => {};
function Session({ subscribe }) {
  useEffect(() => subscribe(), [subscribe]);
  return <p>Connected</p>;
}
function App({ subscribe = defaultSubscribe }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      <StrictMode>{show && <Session subscribe={subscribe} />}</StrictMode>
    </>
  );
}
=== tests
expr | Resource balance survives Strict Mode and remounts | await (async()=>{let active=0;const subscribe=()=>{active++;return ()=>{active--;};};await render(App,{subscribe});const mounted=active===1;await click("#toggle");const hidden=active===0;await click("#toggle");const remounted=active===1;await click("#toggle");return mounted && hidden && remounted && active===0;})()
code | Enables development checks | /<StrictMode>/
