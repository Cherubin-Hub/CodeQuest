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
=== quiz
? What does this print?
```js
const x = "outer";
function show() {
  return x;
}
function caller() {
  const x = "caller";
  return show();
}
console.log(caller());
```
+ `outer`
- `caller`
- `undefined`
> `show` looks up `x` where it was defined, not where it was called.

? What does this print?
```js
let total = 1;
{
  let total = 5;
  total++;
}
console.log(total);
```
- `6`
+ `1`
- `5`
> The block declares its own `total`, which shadows the outer one. Changing it leaves the outer value alone.

? What does this print?
```js
function make(n) {
  return () => n;
}
let n = 10;
const f = make(3);
n = 20;
console.log(f());
```
+ `3`
- `20`
- `10`
> The arrow captures the parameter `n` from its `make` call, not the outer variable with the same name.

? In `let factor = 100; function makeMultiplier(factor) { ... }`, which `factor` does code inside the function see?
- The outer `let factor`
- Whichever was assigned most recently
+ The parameter
> The parameter shadows the outer variable for everything inside the function.

? When is shadowing a problem?
- Whenever a block declares any variable
+ When two names stand for the same value and one hides the other by accident
- Only when using `var`
> Deliberate shadowing of an independent value is fine. Hiding the same business value invites bugs.
