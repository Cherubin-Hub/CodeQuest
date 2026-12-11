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
