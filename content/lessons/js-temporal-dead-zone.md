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
=== quiz
? What does this print?
```js
try {
  console.log(a);
  let a = 1;
} catch (e) {
  console.log(e.name);
}
```
+ `ReferenceError`
- `undefined`
- `1`
> `a` exists in the block but is not initialized yet. Reading it in the temporal dead zone throws.

? What does this print?
```js
console.log(b);
var b = 1;
```
+ `undefined`
- `ReferenceError`
- `1`
> `var` declarations are hoisted and start as `undefined`. Only `let` and `const` have a dead zone.

? What does this print?
```js
let x = "outer";
{
  try {
    console.log(x);
  } catch (e) {
    console.log(e.name);
  }
  let x = "inner";
}
```
- `outer`
+ `ReferenceError`
- `inner`
> The inner `let x` exists for the whole block, so it shadows the outer `x` even before its declaration line.

? What does this print?
```js
console.log(sq(3));
function sq(n) {
  return n * n;
}
```
- `ReferenceError`
+ `9`
- `undefined`
> Function declarations are fully hoisted, which is why they don't tell you how `let` or `const` behave.

? What does this print?
```js
{
  console.log(typeof notDeclared);
  try {
    typeof later;
  } catch (e) {
    console.log(e.name);
  }
  let later = 1;
}
```
- `undefined`, `undefined`
+ `undefined`, `ReferenceError`
- `ReferenceError`, `ReferenceError`
> `typeof` is safe for names that were never declared, but not for a `let` in its dead zone.
