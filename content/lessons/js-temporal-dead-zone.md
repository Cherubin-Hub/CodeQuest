---
title: Diagnose Initialization Order
kind: theory_practice
---
=== theory
let and const names exist within their scope before their declaration executes, but cannot be read until initialized. Reading them in that temporal dead zone throws ReferenceError. Moving a declaration to the top of a block is not always the correct design: make the dependency order explicit so each value is initialized before use. Function declarations behave differently and should not be used to guess variable behavior.
=== task
Repair makeSummary(name) so it returns {label,length}, where label is trimmed name and length is label.length. Initialize label before reading it.
=== hint
Move the label initialization before the length calculation.
=== starter
function makeSummary(name){const length=label.length;const label=name.trim();return {label,length};}
=== solution
function makeSummary(name) {
    const label = name.trim();
    const length = label.length;
    return { label, length };
}
=== tests
expr | Initializes dependencies in order | makeSummary(" Ada ").label==="Ada"&&makeSummary(" Ada ").length===3&&makeSummary(" ").length===0
