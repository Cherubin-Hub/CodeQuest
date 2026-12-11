---
title: Subscribe to a Stable Selected Snapshot
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A selected snapshot should stay equal when unrelated store data changes. Returning a new object on every getSnapshot call breaks the caching contract and may loop. For a simple selector, return a primitive; for structured results, cache or use a library with a documented selector API.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
createStore starts {count:0,theme:"light"}, with set(patch) merging immutably. Count({store}) subscribes using useSyncExternalStore and getSnapshot returning store.getSnapshot().count, a number. App #theme changes theme, #inc changes count. Count must remain correct after either update.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useRef } from "react";
function createStore() {
  let value = { count: 0, theme: "light" };
  const listeners = new Set();
  return {
    getSnapshot: () => value,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(patch) {
      value = { ...value, ...patch };
      listeners.forEach((fn) => fn());
    },
  };
}
function Count({ store }) {
  return <p id="count">0</p>;
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createStore();
  return (
    <>
      <Count store={store.current} />
      <button id="theme" onClick={() => store.current.set({ theme: "dark" })}>
        Theme
      </button>
      <button
        id="inc"
        onClick={() =>
          store.current.set({ count: store.current.getSnapshot().count + 1 })
        }
      >
        Add
      </button>
    </>
  );
}
=== solution
import React, { useRef, useSyncExternalStore } from "react";
function createStore() {
  let value = { count: 0, theme: "light" };
  const listeners = new Set();
  return {
    getSnapshot: () => value,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set(patch) {
      value = { ...value, ...patch };
      listeners.forEach((fn) => fn());
    },
  };
}
function Count({ store }) {
  const count = useSyncExternalStore(
    store.subscribe,
    () => store.getSnapshot().count,
  );
  return <p id="count">{count}</p>;
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createStore();
  return (
    <>
      <Count store={store.current} />
      <button id="theme" onClick={() => store.current.set({ theme: "dark" })}>
        Theme
      </button>
      <button
        id="inc"
        onClick={() =>
          store.current.set({ count: store.current.getSnapshot().count + 1 })
        }
      >
        Add
      </button>
    </>
  );
}
=== tests
expr | Selected value ignores unrelated fields | (await click("#theme"),text("#count")==="0") && (await click("#inc"),text("#count")==="1")
code | Uses the external-store subscription API | /useSyncExternalStore\(/
