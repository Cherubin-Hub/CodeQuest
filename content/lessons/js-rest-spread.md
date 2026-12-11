---
title: Rest Parameters & Spread
kind: theory_practice
---
=== theory
A rest parameter gathers extra arguments into an array: `function collect(...values)`. Spread expands an iterable, as in `collect(...numbers)` or `[...first, ...second]`. Rest must be the last parameter. They share syntax but perform opposite jobs: rest gathers, spread expands.
=== task
Write `sumPrices(taxRate, ...prices)` returning the sum of prices multiplied by `1 + taxRate`. Tax is a fractional rate, such as 0.1. No prices means zero.
=== hint
The rest parameter is an array. Reduce its sum from zero, then apply tax once to the total.
=== starter
function sumPrices(taxRate, ...prices) {
  // Total a variable number of prices.
}
=== solution
function sumPrices(taxRate, ...prices) {
    return prices.reduce((sum, p) => sum + p, 0) * (1 + taxRate);
}
=== tests
expr | Accepts multiple prices | Math.abs(sumPrices(0.1,10,20)-33)<1e-9
expr | Supports spread and no prices | sumPrices(0,...[2,4,6])===12 && sumPrices(0.2)===0

=== quiz
? What does `collect(1, 2)` return?
```js
function collect(...values) {
  return values;
}
```
- `1`
+ `[ 1, 2 ]`
- `3`
> A rest parameter gathers all extra arguments into an array.

? Using the same `collect`, what does `collect()` return?
- `undefined`
+ `[]`
- An error is thrown
> With no extra arguments, the rest parameter is an empty array, never `undefined`.

? What does `f(1, 2, 3)` return?
```js
function f(first, ...rest) {
  return rest;
}
```
- `[ 1, 2, 3 ]`
- `1`
+ `[ 2, 3 ]`
> `first` takes `1`; the rest parameter gathers what's left.

? Which function declaration is a syntax error?
+ `function f(...items, last) {}`
- `function f(first, ...items) {}`
- `function f(...items) {}`
> A rest parameter must be the last parameter.

? With `const nums = [1, 2];`, what does `Math.max(...nums)` return?
- `[ 1, 2 ]`
- `NaN`
+ `2`
> Here `...` is spread: it expands the array into separate arguments, the opposite job of rest.
