---
title: Design an External Store Contract
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An external store lives outside React and needs explicit ownership. getSnapshot must return the same value while nothing changed; subscribe returns an unsubscribe function. Immutable updates make changes detectable. Avoid a module-global store for private user data in a server-rendered app, where requests could share a process.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement createStore(initial) returning getSnapshot, subscribe(listener), and set(next). set notifies listeners only when !Object.is(old,next). subscribe returns an idempotent unsubscribe. App uses a local store and #change sets 2, then shows #snapshot. Tests inspect the contract directly.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useRef } from "react";
function createStore(initial) {
  return { getSnapshot: () => initial, subscribe: () => () => {}, set() {} };
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createStore(1);
  const [snapshot, setSnapshot] = useState(1);
  return (
    <>
      <button
        id="change"
        onClick={() => {
          store.current.set(2);
          setSnapshot(store.current.getSnapshot());
        }}
      >
        Change
      </button>
      <p id="snapshot">{snapshot}</p>
    </>
  );
}
=== solution
import React, { useState, useRef } from "react";
function createStore(initial) {
  let value = initial;
  const listeners = new Set();
  return {
    getSnapshot: () => value,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(next) {
      if (Object.is(value, next)) return;
      value = next;
      [...listeners].forEach((listener) => listener());
    },
  };
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createStore(1);
  const [snapshot, setSnapshot] = useState(1);
  return (
    <>
      <button
        id="change"
        onClick={() => {
          store.current.set(2);
          setSnapshot(store.current.getSnapshot());
        }}
      >
        Change
      </button>
      <p id="snapshot">{snapshot}</p>
    </>
  );
}
=== tests
expr | Stable snapshots and meaningful notification | (()=>{const original={count:1};const s=createStore(original);let calls=0;const stop=s.subscribe(()=>calls++);s.set(original);const stable=s.getSnapshot()===original && calls===0;s.set({count:2});stop();stop();s.set({count:3});return stable && calls===1 && s.getSnapshot().count===3;})()
expr | Store instances do not share private state | (()=>{const a=createStore(1),b=createStore(1);a.set(2);return b.getSnapshot()===1;})()
