---
title: Associate Metadata without Mutating Keys
kind: theory_practice
---
=== theory
WeakMap uses objects as keys without making their lifetime depend on the metadata collection. It has no iteration or size API because garbage collection is nondeterministic. Do not write tests that require collection at a particular instant. WeakMap is useful for private metadata when you do not own the objects and should not add properties to them.
=== task
Write createVisits() returning visit(object) and count(object). Track per-object visit counts in WeakMap without adding properties to objects. count for an unseen object returns 0.
=== hint
Use WeakMap.get/set; do not assign a count property onto the key.
=== starter
function createVisits(){}
=== solution
function createVisits() {
    const counts = new WeakMap();
    return { visit(object) {
            const n = (counts.get(object) ?? 0) + 1;
            counts.set(object, n);
            return n;
        }, count(object) {
            return counts.get(object) ?? 0;
        } };
}
=== tests
expr | Tracks identity without modifying objects | (()=>{const visits=createVisits(),a=Object.freeze({}),b={};return visits.visit(a)===1&&visits.visit(a)===2&&visits.count(b)===0&&Object.keys(a).length===0;})()
=== quiz
? What does `new WeakMap().set("a", 1)` do?
- Stores the entry like a Map
+ Throws a `TypeError`
- Returns `undefined` and stores nothing
> A WeakMap key must be an object (or a non-registered symbol), not a string.

? Why does a WeakMap have no `size` and cannot be iterated?
- To make it faster than Map
- Because its values are private
+ Entries disappear whenever the garbage collector frees a key, which is unpredictable
> If you could list the entries, the result would depend on when garbage collection happened.

? What does this print?
```js
const obj = Object.freeze({});
const meta = new WeakMap();
meta.set(obj, 1);
console.log(meta.get(obj), Object.keys(obj).length);
```
- It throws, because `obj` is frozen
+ `1 0`
- `1 1`
> The metadata lives in the WeakMap, so the object itself is not changed, even when frozen.

? What does `new WeakMap().get({})` return?
+ `undefined`
- `0`
- `null`
> A missing key gives `undefined`, so an unseen object's count must default to 0.

? How should a test check WeakMap-based code?
- Force garbage collection and check that the entry is gone
- Count the WeakMap's entries
+ Check the observable behavior, not when collection happens
> Collection timing is not deterministic, so tests should not depend on it.
