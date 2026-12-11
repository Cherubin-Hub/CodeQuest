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
