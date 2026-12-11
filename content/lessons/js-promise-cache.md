---
title: Deduplicate In-Flight Work
kind: mastery
---
=== theory
Caching a Promise lets simultaneous callers share one in-flight operation. Store the Promise before waiting for it. If it rejects, evict it so later callers can retry. Be careful with async wrappers: they adopt another Promise’s result but return a different Promise identity. Return the cached Promise directly when identity is part of your API.
=== task
Write `cacheLoader(load)` returning a non-async function `get(key)`. Calls for the same key return the same Promise, including while work is pending. Cache successes. Evict rejected entries, including synchronous loader throws, so later calls retry.
=== hint
Create and store a Promise before returning it. Its catch handler deletes the cache entry and rethrows.
=== starter
function cacheLoader(load) {
  // Store in-flight Promises, evict on rejection.
}
=== solution
function cacheLoader(load) {
    const cache = new Map();
    return key => {
        if (cache.has(key))
            return cache.get(key);
        const pending = Promise.resolve().then(() => load(key)).catch(e => {
            cache.delete(key);
            throw e;
        });
        cache.set(key, pending);
        return pending;
    };
}
=== tests
expr | Shares in-flight and completed work | await (async()=>{let n=0;const get=cacheLoader(async k=>{n++;return k*2;});const a=get(3),b=get(3);const value=await a;return a===b&&value===6&&get(3)===a&&n===1;})()
expr | Evicts failures for retry | await (async()=>{let n=0;const get=cacheLoader(()=>{if(++n===1)throw new Error("x");return 7;});try{await get("a");}catch{}return (await get("a"))===7&&n===2;})()
