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
=== quiz
? What does this print?
```js
const cache = new Map([["a", 0]]);
console.log(cache.get("a") || "miss", cache.has("a"));
```
- `0 true`
+ `miss true`
- `miss false`
> `0` is falsy, so a truthiness check wrongly treats a cached zero as a miss. `has` tells the truth.

? What does this print?
```js
const cache = new Map();
cache.set("x", undefined);
console.log(cache.get("x"), cache.get("y"), cache.has("x"));
```
- `undefined undefined false`
- `null undefined true`
+ `undefined undefined true`
> `get` returns `undefined` both for a stored `undefined` and a missing key. Only `has` can tell them apart.

? The wrapped function throws for an input. What should the memoized wrapper do?
- Cache the error and rethrow it on every later call
- Cache `undefined` for that input
+ Let the error propagate without caching, so the next call tries again
> A failure may be temporary. Caching it would make the wrapper fail forever for that key.

? Which function is a bad candidate for memoization?
+ `() => Date.now()`
- `n => n * n`
- `s => s.trim()`
> Memoization assumes the same key always gives the same result. A clock value changes on every call.

? What is the main risk of a cache with no limit?
- It returns stale results for the same input
+ It grows with every distinct input
- It makes the first call slower
> Each new key adds an entry forever. Real applications define a lifetime or size limit.
