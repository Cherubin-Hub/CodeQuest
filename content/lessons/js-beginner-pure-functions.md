---
title: Keep a Calculation Free of Hidden State
kind: theory_practice
---
=== theory
A function that changes outside state is harder to predict. A pure calculation uses its arguments and returns a result without changing them. You can call it repeatedly and get the same answer for the same inputs. Not every operation can be pure, but separating calculations from printing and storage simplifies debugging.
=== task
Write discountedPrice(price,percent) returning price minus the requested percentage. Do not change the outside variable originalPrice. Percent is from 0 to 100.
=== hint
Return price - price * percent / 100 without assigning to outside variables.
=== starter
const originalPrice=100;
function discountedPrice(price,percent){
 // Calculate from the parameters only.
}
=== solution
const originalPrice = 100;
function discountedPrice(price, percent) {
    return price - price * percent / 100;
}
=== tests
expr | Uses each input without accumulated state | discountedPrice(80,25)===60&&discountedPrice(80,25)===60&&discountedPrice(30,0)===30
expr | Preserves outside state and handles full discount | originalPrice===100&&discountedPrice(55,100)===0

=== quiz
? Which function is pure?
+ `function add(a, b) { return a + b; }`
- `function addToTotal(n) { total += n; return total; }`
- `function addAndLog(a, b) { saved.push(a + b); }`
> `add` only uses its arguments and returns a result. The others change outside variables.

? What does this print?
```js
let count = 0;
function bump() {
  count++;
  return count;
}
console.log(bump(), bump());
```
- `1 1`
+ `1 2`
- `0 1`
> `bump` changes outside state, so the same call gives a different answer each time.

? What does `200 - 200 * 10 / 100` evaluate to?
- `19`
+ `180`
- `0`
> `*` and `/` run before `-`: `200 * 10 / 100` is `20`, and `200 - 20` is `180`.

? Why keep calculations separate from printing and storage?
- Pure functions run faster
+ They are easier to test and debug because the same inputs give the same result
- JavaScript requires it
> A calculation with no hidden side effects can be called and checked repeatedly.
