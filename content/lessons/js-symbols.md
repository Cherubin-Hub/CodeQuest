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
