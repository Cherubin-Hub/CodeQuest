---
title: Invalidate without Resurrecting Stale Cache Entries
kind: theory_practice
xp: 20
gems: 5
---
=== theory
After a mutation, cached data may no longer be valid. Invalidation should make the next read request fresh data. An old request can still settle later, so its failure must not delete a newer cache entry for the same key. Promise identity provides a useful ownership check. Components must still guard their own stale view updates.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement createCache(load) with get(key) sharing promises and invalidate(key) deleting that entry. Rejection deletes only if its promise is still current. Tests invalidate a pending request, start another, then reject the old one: the newer promise must remain cached. App #load/#refresh demonstrates a local incrementing loader and #value.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useRef } from "react";
function createCache(load) {
  return {
    get: (key) => Promise.resolve().then(() => load(key)),
    invalidate() {},
  };
}
function App() {
  const calls = useRef(0);
  const cache = useRef(null);
  if (!cache.current) cache.current = createCache(() => ++calls.current);
  const [value, setValue] = useState(0);
  return (
    <>
      <button
        id="load"
        onClick={async () => setValue(await cache.current.get("a"))}
      >
        Load
      </button>
      <button
        id="refresh"
        onClick={async () => {
          cache.current.invalidate("a");
          setValue(await cache.current.get("a"));
        }}
      >
        Refresh
      </button>
      <p id="value">{value}</p>
    </>
  );
}
=== solution
import React, { useState, useRef } from "react";
function createCache(load) {
  const entries = new Map();
  return {
    get(key) {
      if (entries.has(key)) return entries.get(key);
      const promise = Promise.resolve()
        .then(() => load(key))
        .catch((error) => {
          if (entries.get(key) === promise) entries.delete(key);
          throw error;
        });
      entries.set(key, promise);
      return promise;
    },
    invalidate(key) {
      entries.delete(key);
    },
  };
}
function App() {
  const calls = useRef(0);
  const cache = useRef(null);
  if (!cache.current) cache.current = createCache(() => ++calls.current);
  const [value, setValue] = useState(0);
  return (
    <>
      <button
        id="load"
        onClick={async () => setValue(await cache.current.get("a"))}
      >
        Load
      </button>
      <button
        id="refresh"
        onClick={async () => {
          cache.current.invalidate("a");
          setValue(await cache.current.get("a"));
        }}
      >
        Refresh
      </button>
      <p id="value">{value}</p>
    </>
  );
}
=== tests
expr | Refresh fetches again while ordinary read reuses | (await click("#load"),text("#value")==="1") && (await click("#load"),text("#value")==="1") && (await click("#refresh"),text("#value")==="2")
expr | Old failure cannot evict a new request | await (async()=>{const requests=[];const cache=createCache(()=>new Promise((resolve,reject)=>requests.push({resolve,reject})));const old=cache.get("a");const handled=old.catch(()=>{});await Promise.resolve();cache.invalidate("a");const current=cache.get("a");await Promise.resolve();requests[0].reject(new Error("old"));await handled;const kept=cache.get("a")===current;requests[1].resolve("new");return kept && await current==="new";})()
