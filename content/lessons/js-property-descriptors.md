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
