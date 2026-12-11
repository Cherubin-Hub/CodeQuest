---
title: Cancel Work During Effect Cleanup
kind: theory_practice
xp: 20
gems: 5
---
=== theory
AbortController lets compatible operations stop work. Create one for each effect setup and abort it in cleanup. Aborting is a request to the operation, not proof it stopped, so also prevent inactive effects from updating the view. Expected cancellation should not produce a user-facing failure.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Loader({load}) calls load({signal}) once per load identity. Pass a fresh AbortController signal, abort it on unmount, and ignore late settlements. App #toggle hides Loader. On success show its string in #result; on genuine failure show Could not load.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
const defaultLoad = () => Promise.resolve("Ready");
function Loader({ load }) {
  return <p id="result">Loading</p>;
}
function App({ load = defaultLoad }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Loader load={load} />}
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
const defaultLoad = () => Promise.resolve("Ready");
function Loader({ load }) {
  const [result, setResult] = useState("Loading");
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    load({ signal: controller.signal }).then(
      (v) => {
        if (active) setResult(v);
      },
      () => {
        if (active && !controller.signal.aborted) setResult("Could not load");
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [load]);
  return <p id="result">{result}</p>;
}
function App({ load = defaultLoad }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Loader load={load} />}
    </>
  );
}
=== tests
expr | Unmount aborts the owned request | await (async()=>{let signal;await render(App,{load:options=>{signal=options.signal;return new Promise(()=>{});}});const before=signal && !signal.aborted;await click("#toggle");return before && signal.aborted && $("#result")===null;})()
expr | Successful loader is rendered | text("#result")==="Ready"
