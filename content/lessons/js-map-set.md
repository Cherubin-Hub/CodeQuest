---
title: Index and Deduplicate with Map & Set
kind: theory_practice
---
=== theory
A Map stores key/value pairs without object-prototype key collisions. A Set stores unique values. Both use value equality for primitives and identity for objects. Map.set replaces a value for an existing key without changing that key’s insertion position. These tools can eliminate repeated scans when grouping or indexing data.

```js
const seen = new Set(["a", "a", "b"]);
seen.add("c");
console.log(seen.has("a")); // true
const byId = new Map();
byId.set("a", { name: "Ada" });
console.log(byId.get("a").name); // Ada
```
=== task
Write `uniqueById(records)` using a Map. Keep the last record for each id, but order the output by when each id first appeared. Return [] for empty input.
=== hint
Map.set replaces duplicate keys without moving their insertion position. Return the Map values as an array.
=== starter
function uniqueById(records) {
  // Index records by id.
}
=== solution
function uniqueById(records) {
    const index = new Map();
    for (const r of records)
        index.set(r.id, r);
    return [...index.values()];
}
=== tests
expr | Keeps last records in first-key order | JSON.stringify(uniqueById([{id:"a",v:1},{id:"b",v:2},{id:"a",v:3}]))==='[{"id":"a","v":3},{"id":"b","v":2}]'
expr | Handles unusual keys and empty input | uniqueById([{id:"__proto__"},{id:"constructor"}]).length===2 && uniqueById([]).length===0
=== quiz
? What does `new Set(["a", "a", "b"]).size` evaluate to?
+ `2`
- `3`
- `1`
> A Set keeps only unique values, so the duplicate `"a"` is stored once.

? What does this print?
```js
const s = new Set();
s.add({ id: 1 });
s.add({ id: 1 });
console.log(s.size);
```
+ `2`
- `1`
- `0`
> Objects are compared by identity. Two separate object literals are different values even when they look the same.

? What does this print?
```js
const m = new Map();
m.set("a", 1);
m.set("b", 2);
m.set("a", 3);
console.log(JSON.stringify([...m]));
```
- `[["b",2],["a",3]]`
+ `[["a",3],["b",2]]`
- `[["a",1],["b",2]]`
> Setting an existing key replaces its value but keeps the key in its original insertion position.

? What does this print?
```js
const o = {};
o["__proto__"] = "x";
const m = new Map();
m.set("__proto__", "x");
console.log(Object.keys(o).length, m.size);
```
- `1 1`
- `1 0`
+ `0 1`
> On a plain object, `__proto__` is a special accessor, so no own key is created. A Map treats it as an ordinary key.

? How do you get a Map's values as an array?
- `Object.values(map)`
- `map.values`
+ `[...map.values()]`
- `map.toArray()`
> `map.values()` returns an iterator; spreading it fills an array. `Object.values` only sees own object properties, which a Map does not use for entries.
