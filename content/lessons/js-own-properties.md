---
title: Check Whether Data Is Actually Present
kind: theory_practice
---
=== theory
Reading record[key] can find an inherited property, and a real own field may contain undefined. Use Object.hasOwn(record,key) to distinguish ownership from value. This matters when interpreting settings and data sent by other systems. A missing setting and a present setting containing undefined are not always the same state.
=== task
Write readOwn(record,key,fallback) returning record[key] only when key is an own property; otherwise return fallback. Preserve own undefined and zero.
=== hint
Choose based on Object.hasOwn, not truthiness or the in operator.
=== starter
function readOwn(record,key,fallback){}
=== solution
function readOwn(record, key, fallback) {
    return Object.hasOwn(record, key) ? record[key] : fallback;
}
=== tests
expr | Preserves own falsy values | readOwn({a:0},"a",9)===0&&readOwn({a:undefined},"a",9)===undefined
expr | Does not expose inherited fields | readOwn({},"constructor","missing")==="missing"
