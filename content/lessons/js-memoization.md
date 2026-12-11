---
title: Memoize a Deterministic Function
kind: theory_practice
---
=== theory
Memoization trades memory for avoiding repeated work. It is appropriate when a function returns the same result for the same key and cached results can safely be reused. Map.has is essential: a cached result may be zero, false, or undefined. Define a cache lifetime in real applications; an unbounded cache grows with distinct inputs.
=== task
Write `memoize(fn)` returning a unary wrapper caching results by its argument using Map. Cache undefined too. If fn throws, do not cache the failure; the next call should try again.
=== hint
Check cache.has(key), not the truthiness of cache.get(key). Only write the cache after fn returns successfully.
=== starter
function memoize(fn) {
  // Distinguish cached undefined from no entry.
}
=== solution
function memoize(fn) {
    const cache = new Map();
    return key => {
        if (cache.has(key))
            return cache.get(key);
        const value = fn(key);
        cache.set(key, value);
        return value;
    };
}
=== tests
expr | Calls once per key including undefined results | (()=>{let n=0;const f=memoize(x=>{n++;return x===0?undefined:x*2;});return f(0)===undefined&&f(0)===undefined&&f(3)===6&&f(3)===6&&n===2;})()
expr | Retries after a thrown error | (()=>{let n=0;const f=memoize(()=>{if(++n===1)throw new Error("x");return 9;});try{f("a");}catch{}return f("a")===9&&f("a")===9&&n===2;})()
