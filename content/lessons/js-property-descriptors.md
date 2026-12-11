---
title: Control Writable and Enumerable Properties
kind: theory_practice
---
=== theory
Object.defineProperty can control whether a property is writable, enumerable and configurable. Defaults are false when these flags are omitted. A non-enumerable property does not appear in Object.keys but is still readable. This controls API behavior, not confidentiality: hiding a field from enumeration does not make it a secret.
=== task
Write tagRecord(record,id) returning the same record after defining a nonwritable, nonenumerable, nonconfigurable own property recordId with the supplied value.
=== hint
Specify all three flags so the descriptor contract is visible.
=== starter
function tagRecord(record,id){}
=== solution
function tagRecord(record, id) {
    Object.defineProperty(record, "recordId", { value: id, writable: false, enumerable: false, configurable: false });
    return record;
}
=== tests
expr | Defines the requested descriptor | (()=>{const a={name:"A"};if(tagRecord(a,7)!==a)return false;const d=Object.getOwnPropertyDescriptor(a,"recordId");return a.recordId===7&&!d.writable&&!d.enumerable&&!d.configurable&&!Object.keys(a).includes("recordId");})()
=== quiz
? If `Object.defineProperty` is called with only a `value`, what are `writable`, `enumerable` and `configurable`?
- All `true`
- `writable` is `true`, the others `false`
+ All `false`
> Omitted flags default to `false` with `defineProperty`. Normal assignment is the one that makes them `true`.

? What does this print?
```js
const o = { name: "A" };
Object.defineProperty(o, "id", { value: 7 });
console.log(Object.keys(o), o.id);
```
+ `[ 'name' ] 7`
- `[ 'name', 'id' ] 7`
- `[ 'name' ] undefined`
> A non-enumerable property is hidden from `Object.keys` but can still be read directly.

? What does this print?
```js
"use strict";
const o = {};
Object.defineProperty(o, "id", { value: 7 });
try {
  o.id = 8;
} catch (e) {
  console.log(e.name);
}
console.log(o.id);
```
- `8`
+ `TypeError`, then `7`
- `7`
> In strict mode, assigning to a non-writable property throws, and the value stays unchanged.

? What does `JSON.stringify` do with a non-enumerable own property?
- Includes it
- Throws an error
+ Leaves it out
> `JSON.stringify` only serializes own enumerable properties.

? Does making a property non-enumerable keep its value secret?
- Yes, other code cannot read it
+ No, it is still readable by anyone with the object
> Enumerability affects listing, not access. It controls API behavior, not confidentiality.
