---
title: Test the Exact Boundary
kind: theory_practice
---
=== theory
A condition such as age >= 18 has three important nearby cases: below the boundary, exactly at it, and above it. Testing only a typical successful value can miss a wrong > operator. Small examples act as a specification. Repeat this technique for ranges, loop limits, budgets, and array indices.
=== task
Repair canRegister(age) to return true at age 18 and above, false below 18. Inputs are nonnegative whole-number ages.
=== hint
An inclusive lower bound uses >=.
=== starter
function canRegister(age){return age>18;}
=== solution
function canRegister(age) {
    return age >= 18;
}
=== tests
expr | Checks below, at, and above the boundary | !canRegister(17)&&canRegister(18)&&canRegister(19)
expr | Handles the lower end | !canRegister(0)

=== quiz
? Which set of ages best tests the rule `age >= 18`?
- `5`, `30`, `60`
+ `17`, `18`, `19`
- `18`, `18`, `18`
> Test just below, exactly at, and just above the boundary.

? With `function canRegister(age) { return age > 18; }`, what is `canRegister(18)`?
- `true`
+ `false`
- `undefined`
> `18 > 18` is `false`. The boundary value itself is excluded by `>`.

? Which single test would catch someone writing `>` instead of `>=`?
- `canRegister(30)`
- `canRegister(5)`
+ `canRegister(18)`
> Only the exact boundary gives different results for `>` and `>=`.

? For an array with `length` 5, which index is the last valid one?
- `5`
+ `4`
- `6`
> Indexes run from `0` to `length - 1`, another boundary worth testing.
