---
title: Mastery — Batch Store Notifications
kind: mastery
xp: 45
gems: 10
---
=== theory
External stores may need atomic multi-field updates so consumers never observe a partially updated domain operation. A batch can defer notifications until the outermost batch ends. Use try/finally so an exception does not leave the store permanently muted. This is a local store exercise, not a database transaction or rollback implementation.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement createBatchedStore(initial) with getSnapshot, subscribe, set and batch(fn). set uses Object.is, and batch emits at most one notification if any set changed a value. Nested batches notify only at outer completion. Exceptions still release batching and rethrow; this contract commits preceding sets and does not roll them back. App runs set(1),set(2) in one batch and displays 2 in #value.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function createBatchedStore(initial) {
  let value = initial;
  return {
    getSnapshot: () => value,
    subscribe: () => () => {},
    set(next) {
      value = next;
    },
    batch(fn) {
      fn();
    },
  };
}
function App() {
  const [value, setValue] = useState(0);
  return (
    <>
      <button
        onClick={() => {
          const store = createBatchedStore(0);
          store.batch(() => {
            store.set(1);
            store.set(2);
          });
          setValue(store.getSnapshot());
        }}
      >
        Batch
      </button>
      <p id="value">{value}</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
function createBatchedStore(initial) {
  let value = initial,
    depth = 0,
    dirty = false;
  const listeners = new Set();
  function flush() {
    if (depth === 0 && dirty) {
      dirty = false;
      [...listeners].forEach((fn) => fn());
    }
  }
  const store = {
    getSnapshot: () => value,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(next) {
      if (Object.is(value, next)) return;
      value = next;
      dirty = true;
      flush();
    },
    batch(fn) {
      depth++;
      try {
        return fn();
      } finally {
        depth--;
        flush();
      }
    },
  };
  return store;
}
function App() {
  const [value, setValue] = useState(0);
  return (
    <>
      <button
        onClick={() => {
          const store = createBatchedStore(0);
          store.batch(() => {
            store.set(1);
            store.set(2);
          });
          setValue(store.getSnapshot());
        }}
      >
        Batch
      </button>
      <p id="value">{value}</p>
    </>
  );
}
=== tests
expr | Nested batches notify once with final snapshot | (()=>{const s=createBatchedStore(0),seen=[];s.subscribe(()=>seen.push(s.getSnapshot()));s.batch(()=>{s.set(1);s.batch(()=>s.set(2));s.set(3);});return seen.join(",")==="3";})()
expr | Exceptions cannot leave notifications muted | (()=>{const s=createBatchedStore(0),seen=[];s.subscribe(()=>seen.push(s.getSnapshot()));try{s.batch(()=>{s.set(1);throw new Error("stop");});}catch{}s.set(2);return seen.join(",")==="1,2";})()
