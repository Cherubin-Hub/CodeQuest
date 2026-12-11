---
title: Resynchronize When a Dependency Changes
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An effect reads reactive values from the render that created it. If it synchronizes a selected room, room must be in the dependencies. Cleanup should undo the old synchronization before setting up the new one. Suppressing the dependency lint rule hides stale-data bugs instead of fixing their ownership.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Room({name}) subscribes to window event "room:"+name and shows #count. Implement its effect with [name] and cleanup. App #switch changes alpha to beta; #old and #new send alpha/beta events. After switching, only beta increments the retained count.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Room({ name }) {
  const [count, setCount] = useState(0);
  return <p id="count">{count}</p>;
}
function App() {
  const [name, setName] = useState("alpha");
  return (
    <>
      <Room name={name} />
      <button id="switch" onClick={() => setName("beta")}>
        Switch
      </button>
      <button
        id="old"
        onClick={() => window.dispatchEvent(new window.Event("room:alpha"))}
      >
        Alpha
      </button>
      <button
        id="new"
        onClick={() => window.dispatchEvent(new window.Event("room:beta"))}
      >
        Beta
      </button>
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
function Room({ name }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const event = "room:" + name;
    const onSignal = () => setCount((n) => n + 1);
    window.addEventListener(event, onSignal);
    return () => window.removeEventListener(event, onSignal);
  }, [name]);
  return <p id="count">{count}</p>;
}
function App() {
  const [name, setName] = useState("alpha");
  return (
    <>
      <Room name={name} />
      <button id="switch" onClick={() => setName("beta")}>
        Switch
      </button>
      <button
        id="old"
        onClick={() => window.dispatchEvent(new window.Event("room:alpha"))}
      >
        Alpha
      </button>
      <button
        id="new"
        onClick={() => window.dispatchEvent(new window.Event("room:beta"))}
      >
        Beta
      </button>
    </>
  );
}
=== tests
expr | Replaces old subscription | (await click("#old"),text("#count")==="1") && (await click("#switch"),await click("#old"),text("#count")==="1") && (await click("#new"),text("#count")==="2")
