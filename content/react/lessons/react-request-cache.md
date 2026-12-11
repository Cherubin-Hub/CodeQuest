---
title: Deduplicate In-Flight Requests
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Two components may request the same resource before either receives a response. Caching the in-flight promise can deduplicate the work. Define cache scope, key ownership and rejection policy explicitly. This lab cache is created per owner and retains successful promises until invalidation; it is not a general data library, eviction policy or safe global cache for private SSR data.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement createRequestCache(load) returning get(key). The first call stores a promise; concurrent calls for the same key return that exact promise. Different keys are independent. Failed requests are evicted so a later call retries. Convert synchronous loader throws into rejected promises. App gets guide twice and shows the resolved value in #result after #load.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function createRequestCache(load) {
  return { get: (key) => Promise.resolve().then(() => load(key)) };
}
function App() {
  const [result, setResult] = useState("Ready");
  return (
    <>
      <button
        id="load"
        onClick={async () => {
          const cache = createRequestCache((key) => Promise.resolve(key));
          setResult(await cache.get("guide"));
        }}
      >
        Load
      </button>
      <p id="result">{result}</p>
    </>
  );
}
=== solution
import React, { useState } from "react";
function createRequestCache(load) {
  const pending = new Map();
  return {
    get(key) {
      if (pending.has(key)) return pending.get(key);
      const promise = Promise.resolve()
        .then(() => load(key))
        .catch((error) => {
          if (pending.get(key) === promise) pending.delete(key);
          throw error;
        });
      pending.set(key, promise);
      return promise;
    },
  };
}
function App() {
  const [result, setResult] = useState("Ready");
  return (
    <>
      <button
        id="load"
        onClick={async () => {
          const cache = createRequestCache((key) => Promise.resolve(key));
          const a = cache.get("guide"),
            b = cache.get("guide");
          setResult((await a) + ":" + (a === b ? "shared" : "separate"));
        }}
      >
        Load
      </button>
      <p id="result">{result}</p>
    </>
  );
}
=== tests
expr | Concurrent same-key calls share one promise | await (async()=>{let calls=0;const cache=createRequestCache(async key=>{calls++;return key;});const a=cache.get("a"),b=cache.get("a"),c=cache.get("b");return a===b && a!==c && (await a)==="a" && (await c)==="b" && calls===2;})()
expr | Failure can retry, including synchronous throws | await (async()=>{let calls=0;const cache=createRequestCache(()=>{if(++calls===1)throw new Error("offline");return "ok";});try{await cache.get("a");}catch{}return await cache.get("a")==="ok" && calls===2;})()
expr | UI shows shared request result | (await click("#load"),text("#result")==="guide:shared")
