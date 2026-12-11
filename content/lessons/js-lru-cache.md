---
title: Bound Memory with an LRU Cache
kind: theory_practice
---
=== theory
A least-recently-used cache evicts the entry that has gone longest without a successful read or write. Map preserves insertion order, so delete then set can move a key to the most-recent end. Check has before reading: undefined can be a cached value. Bound capacity to keep memory proportional to the configured limit.
=== task
Write `createLRU(capacity)` with `get(key)` (undefined when missing), `set(key,value)`, and `keys()` returning least-to-most-recent keys. A successful get refreshes recency; updating a key refreshes it without increasing size. Require positive integer capacity or throw RangeError.
=== hint
A successful read deletes then reinserts its key. After a write, remove the first Map key if capacity was exceeded.
=== starter
function createLRU(capacity) {
  // Map insertion order can track recency.
}
=== solution
function createLRU(capacity) {
    if (!Number.isInteger(capacity) || capacity < 1)
        throw new RangeError("Invalid capacity");
    const cache = new Map();
    return { get(key) {
            if (!cache.has(key))
                return undefined;
            const value = cache.get(key);
            cache.delete(key);
            cache.set(key, value);
            return value;
        }, set(key, value) {
            cache.delete(key);
            cache.set(key, value);
            if (cache.size > capacity)
                cache.delete(cache.keys().next().value);
        }, keys() {
            return [...cache.keys()];
        } };
}
=== tests
expr | Evicts the least recently used key after reads | (()=>{const c=createLRU(2);c.set("a",1);c.set("b",2);c.get("a");c.set("c",3);return c.get("b")===undefined&&c.keys().join()==="a,c";})()
expr | Refreshes updates and cached undefined | (()=>{const c=createLRU(2);c.set("a",undefined);c.set("b",2);c.get("a");c.set("c",3);c.set("a",4);return c.get("a")===4&&c.keys().join()==="c,a";})()
expr | Validates capacity | (()=>{let n=0;for(const k of [0,-1,1.5])try{createLRU(k);}catch(e){if(e instanceof RangeError)n++;}return n===3;})()
=== quiz
? What does this print?
```js
const m = new Map([["a", 1], ["b", 2]]);
m.delete("a");
m.set("a", 1);
console.log([...m.keys()].join());
```
+ `b,a`
- `a,b`
- `a`
> Deleting and re-adding moves the key to the end, the most-recent position.

? What does this print?
```js
const m = new Map([["a", 1], ["b", 2]]);
m.set("a", 9);
console.log([...m.keys()].join());
```
- `b,a`
- `a,b,a`
+ `a,b`
> Updating an existing key keeps its position. To refresh recency, delete it first.

? What does this print?
```js
const m = new Map([["x", 1], ["y", 2], ["z", 3]]);
console.log(m.keys().next().value);
```
- `z`
+ `x`
- `1`
> The first key in insertion order is the least recently used, so it is the one to evict.

? Capacity 2: `set("a")`, `set("b")`, `get("a")`, `set("c")`. Which key is evicted?
- `a`
+ `b`
- `c`
> Reading `a` refreshed it, so `b` has gone the longest without use.

? How does `get` tell a cached `undefined` from a missing key?
+ Check `map.has(key)`
- Check `map.get(key) !== undefined`
- Check `map.size`
> `get` returns `undefined` in both cases. Only `has` knows whether the key is stored.
