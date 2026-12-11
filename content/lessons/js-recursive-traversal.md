---
title: Recursion with a Base Case
kind: theory_practice
---
=== theory
A recursive function solves a smaller version of the same problem. It needs a base case that stops calls and a step that makes progress toward it. Nested arrays are a natural example: a number is already a leaf, while an array contains more values to visit. Very deep recursion can exceed the call stack, so later lessons use explicit worklists.
=== task
Write `sumNested(value)` for finite numbers or nested arrays of these values. Return the total of all numbers; [] contributes zero. Do not mutate arrays.
=== hint
Return a number directly. For an array, reduce from zero and recursively sum every child.
=== starter
function sumNested(value) {
  // Base case: a number. Recursive case: an array.
}
=== solution
function sumNested(value) {
    return Array.isArray(value) ? value.reduce((sum, item) => sum + sumNested(item), 0) : value;
}
=== tests
expr | Traverses multiple depths | sumNested([1,[2,[3]],[],4])===10 && sumNested([-2,[5]])===3
expr | Handles leaves and empty arrays | sumNested(7)===7 && sumNested([])===0
=== quiz
? Which two parts does every working recursive function need?
- A loop and a counter
- A global variable and a return value
+ A base case that stops, and a step that moves toward it
> Without a base case the calls never stop. Without progress you never reach the base case.

? What does this print?
```js
function count(n) {
  if (n === 0) return 0;
  return 1 + count(n - 1);
}
console.log(count(3));
```
- `0`
+ `3`
- `4`
> Each call adds 1 and recurses on a smaller `n` until the base case returns 0.

? What does `[].reduce((sum, x) => sum + x)` do?
- Returns `0`
+ Throws a `TypeError`
- Returns `undefined`
> Without an initial value, `reduce` has nothing to start with on an empty array. Passing `0` fixes it.

? What does `typeof [1, 2]` evaluate to?
- `"array"`
+ `"object"`
- `"list"`
> Arrays are objects to `typeof`. Use `Array.isArray(value)` to tell an array from a number leaf.

? What can happen when recursing into an extremely deep nested array?
- It returns `NaN`
+ It throws a `RangeError` because the call stack overflows
- It silently skips the deepest values
> Each level adds a stack frame. Very deep input exceeds the limit, which is why explicit worklists exist.
