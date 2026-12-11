---
title: Distinguish Value Equality from Object Identity
kind: theory_practice
---
=== theory
Two separately created objects are different identities even if their fields match. A Set deduplicates primitives by value but objects by identity. For business entities, define an explicit key rather than assuming object equality compares records. Object.is has useful distinctions for NaN and signed zero, while === follows its own numeric rules.
=== task
Write sameEntity(a,b) returning true only when both are non-null objects with own id properties and equal id values using ===. A missing id must not make two empty objects match.
=== hint
Check both shapes and own-field presence before comparing IDs.
=== starter
function sameEntity(a,b){}
=== solution
function sameEntity(a, b) {
    return a !== null && b !== null && typeof a === "object" && typeof b === "object" && Object.hasOwn(a, "id") && Object.hasOwn(b, "id") && a.id === b.id;
}
=== tests
expr | Uses explicit identity fields | sameEntity({id:0},{id:0})&&!sameEntity({id:1},{id:"1"})
expr | Rejects absent identities | !sameEntity({},{})&&!sameEntity(null,{id:1})&&!sameEntity(1,1)
