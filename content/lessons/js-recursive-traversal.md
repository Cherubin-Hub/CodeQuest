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
