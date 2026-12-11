---
title: Own Subscription Cleanup
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An effect that subscribes to an event must unsubscribe the same callback. Dependencies describe when the synchronization changes. Cleanup happens before the next setup and on unmount. Missing cleanup can duplicate notifications when a view remounts.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement useSignalCount() using window event "cq-signal" and an effect with cleanup. App has #send dispatching that event, #toggle mounting/unmounting Counter, and #count showing notifications. Remount starts at zero and one signal increments only once.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function useSignalCount() {
  return 0;
}
function Counter() {
  return <p id="count">{useSignalCount()}</p>;
}
function App() {
  const [show, setShow] = useState(true);
  return (
    <>
      <button
        id="send"
        onClick={() => window.dispatchEvent(new window.Event("cq-signal"))}
      >
        Send
      </button>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Counter />}
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
function useSignalCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const listener = () => setCount((n) => n + 1);
    window.addEventListener("cq-signal", listener);
    return () => window.removeEventListener("cq-signal", listener);
  }, []);
  return count;
}
function Counter() {
  return <p id="count">{useSignalCount()}</p>;
}
function App() {
  const [show, setShow] = useState(true);
  return (
    <>
      <button
        id="send"
        onClick={() => window.dispatchEvent(new window.Event("cq-signal"))}
      >
        Send
      </button>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Counter />}
    </>
  );
}
=== tests
expr | Receives signals and remounts safely | (await click("#send"),text("#count")==="1") && (await click("#toggle"),await click("#send"),await click("#toggle"),text("#count")==="0") && (await click("#send"),text("#count")==="1")
code | Removes the listener | /removeEventListener[\s\S]*listener/
