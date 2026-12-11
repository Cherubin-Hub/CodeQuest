---
title: Preserve a Method Receiver
kind: theory_practice
---
=== theory
For a regular method, `this` is set by the call site: `box.read()` uses box as the receiver. Passing `box.read` as a callback loses that receiver. `box.read.bind(box)` returns a new function with this fixed. Arrow functions capture their surrounding this instead of receiving a new one.
=== task
Write `bindReader(record)` returning a bound version of `record.read`. It must work when invoked as a plain function and must read the latest record value, not a copied value.
=== hint
Return record.read.bind(record), which reads the live receiver instead of capturing its current value.
=== starter
function bindReader(record) {
  // Return a callable method with a fixed receiver.
}
=== solution
function bindReader(record) {
    return record.read.bind(record);
}
=== tests
expr | Preserves the receiver | (() => { const r={value:8,read(){return this.value;}}; const f=bindReader(r); return f()===8; })()
expr | Reads later changes | (() => { const r={value:1,read(){return this.value;}}; const f=bindReader(r); r.value=9; return f()===9 && f.call({value:0})===9; })()
