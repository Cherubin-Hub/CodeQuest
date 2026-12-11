---
title: Subscribe with useSyncExternalStore
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useSyncExternalStore connects React to a store with a stable snapshot contract. Subscribe and getSnapshot should have stable identities. The server snapshot, when needed for SSR, must match the data used for initial hydration. This lab exercises the client subscription; a real SSR app must serialize its initial snapshot deliberately.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Use the supplied createCounterStore. Counter({store}) calls useSyncExternalStore(store.subscribe,store.getSnapshot) and renders #count. App owns one store through a ref and #inc calls store.increment. Updates outside React must still appear.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useRef } from "react";
function createCounterStore() {
  let count = 0;
  const listeners = new Set();
  return {
    getSnapshot: () => count,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    increment() {
      count++;
      listeners.forEach((fn) => fn());
    },
  };
}
function Counter({ store }) {
  return <p id="count">0</p>;
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createCounterStore();
  return (
    <>
      <Counter store={store.current} />
      <button id="inc" onClick={() => store.current.increment()}>
        Add
      </button>
    </>
  );
}
=== solution
import React, { useRef, useSyncExternalStore } from "react";
function createCounterStore() {
  let count = 0;
  const listeners = new Set();
  return {
    getSnapshot: () => count,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    increment() {
      count++;
      listeners.forEach((fn) => fn());
    },
  };
}
function Counter({ store }) {
  const count = useSyncExternalStore(store.subscribe, store.getSnapshot);
  return <p id="count">{count}</p>;
}
function App() {
  const store = useRef(null);
  if (!store.current) store.current = createCounterStore();
  return (
    <>
      <Counter store={store.current} />
      <button id="inc" onClick={() => store.current.increment()}>
        Add
      </button>
    </>
  );
}
=== tests
expr | Reflects external updates | (await click("#inc"),await click("#inc"),text("#count")==="2")
expr | Works with an independently injected store | await (async()=>{const store=createCounterStore();await render(Counter,{store});store.increment();await wait(30);return text("#count")==="1";})()
