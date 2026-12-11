---
title: Reason about Lexical Scope
kind: theory_practice
---
=== theory
A function resolves names in the lexical scopes where it was defined, not in whichever function happens to call it. A block can shadow an outer name without changing it. Avoid accidental shadowing when two names represent the same business value; use it deliberately when it clarifies an independent scope. let and const also have a temporal dead zone before initialization.
=== task
Write makeMultiplier(factor) returning a function multiplying its argument by that captured factor. Later changes to an unrelated outside factor must not affect it.
=== hint
The returned arrow resolves factor from its factory call’s scope.
=== starter
let factor=100;
function makeMultiplier(factor){}
=== solution
let factor = 100;
function makeMultiplier(factor) {
    return value => value * factor;
}
=== tests
expr | Captures the lexical parameter | (()=>{const triple=makeMultiplier(3);factor=9;return triple(4)===12&&makeMultiplier(0)(5)===0;})()
