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
=== quiz
? What does this print?
```js
const a = { id: 1 };
const b = a;
const c = { id: 1 };
console.log(a === b, a === c);
```
- `true true`
- `false false`
+ `true false`
> `b` points at the same object as `a`. `c` is a separate object, so `===` says it is different even with the same fields.

? What does this print?
```js
console.log(NaN === NaN, Object.is(NaN, NaN));
```
- `false false`
+ `false true`
- `true true`
> `===` treats NaN as unequal to itself. `Object.is` reports that both values are NaN.

? What does this print?
```js
console.log(0 === -0, Object.is(0, -0));
```
+ `true false`
- `false false`
- `true true`
> `===` treats signed zeros as equal, while `Object.is` tells them apart.

? What does `({}).id === ({}).id` evaluate to?
- `false`
+ `true`
> Both sides are `undefined`, and `undefined === undefined`. That's why two empty objects must not match just by comparing `id`.

? What does `1 === "1"` evaluate to?
- `true`
+ `false`
> Strict equality does not convert types. A numeric id and a string id are different keys.
