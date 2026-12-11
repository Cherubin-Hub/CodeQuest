---
title: Use Symbols for Noncolliding Keys
kind: theory_practice
---
=== theory
Every Symbol() call creates a unique primitive value, even when descriptions match. A Symbol can key metadata without colliding with ordinary string properties. Symbol properties are not returned by Object.keys, but they remain inspectable through reflection. Use a symbol exported by the owning module when multiple components must share the same metadata key.
=== task
Declare metadataKey as a Symbol. Write attachMetadata(record,value) returning a copied record with value stored under metadataKey. Preserve any ordinary metadata property.
=== hint
Use a computed property keyed by the shared Symbol.
=== starter
const metadataKey = undefined;
function attachMetadata(record,value){}
=== solution
const metadataKey = Symbol("metadata");
function attachMetadata(record, value) {
    return { ...record, [metadataKey]: value };
}
=== tests
expr | Keeps metadata separate from string fields | (()=>{const a={metadata:"public"},b=attachMetadata(a,"internal");return typeof metadataKey==="symbol"&&b[metadataKey]==="internal"&&b.metadata==="public"&&a[metadataKey]===undefined;})()
=== quiz
? What does `Symbol("id") === Symbol("id")` evaluate to?
- `true`
+ `false`
> Every `Symbol()` call creates a unique value. The description is only a label.

? What does this print?
```js
const key = Symbol("meta");
const o = { name: "A", [key]: 1 };
console.log(Object.keys(o), Object.getOwnPropertySymbols(o).length);
```
- `[ 'name', 'meta' ] 1`
- `[ 'name' ] 0`
+ `[ 'name' ] 1`
> Symbol keys are skipped by `Object.keys`, but reflection still finds them.

? What does this print?
```js
const key = Symbol("k");
const o = {};
o[key] = "sym";
o.key = "str";
console.log(o[key], o.key);
```
- `str str`
- `sym sym`
+ `sym str`
> `o.key` is the string property `"key"`. Only bracket access with the variable uses the symbol.

? What does this print?
```js
const key = Symbol("k");
const a = { [key]: 1 };
const b = { ...a };
console.log(b[key]);
```
- `undefined`
- It throws a `TypeError`
+ `1`
> Object spread copies own enumerable symbol properties as well as string ones.

? Two modules each create `Symbol("meta")` for metadata. Can one read the other's metadata?
+ No, they are different symbols; the owning module should export one shared symbol
- Yes, the descriptions match
> Sharing a key means sharing the same symbol value, usually exported by one module.
