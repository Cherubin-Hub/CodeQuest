---
title: Aggregate with reduce
kind: theory_practice
---
=== theory
`reduce` passes an accumulator and each item to a callback. Always supply an initial value when empty input is valid: `values.reduce((sum, value) => sum + value, 0)`. The callback returns the next accumulator. An object accumulator can group totals by key, replacing several parallel arrays with a structured report.
=== task
Write `cartTotal(lines)` using `reduce`. Each line has `price` and `quantity`; return the sum of price times quantity, including zero for an empty cart.
=== hint
Use an initial accumulator of zero and add line.price * line.quantity on each step.
=== starter
function cartTotal(lines) {
  // Reduce to one number.
}
=== solution
function cartTotal(lines) {
    return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
}
=== tests
code | Uses reduce to aggregate records | /[.]reduce[(]/
expr | Calculates weighted totals | cartTotal([{price:3,quantity:2},{price:5,quantity:3}])===21
expr | Handles empty and zero quantities | cartTotal([])===0 && cartTotal([{price:9,quantity:0}])===0

=== quiz
? What does `[1, 2, 3].reduce((sum, v) => sum + v, 0)` return?
- `[ 1, 3, 6 ]`
+ `6`
- `0`
> The accumulator starts at `0` and each step returns the new sum.

? What happens with `[].reduce((sum, v) => sum + v)` (no initial value)?
- It returns `0`
- It returns `undefined`
+ A `TypeError` is thrown
> With no items and no initial value there is nothing to start from. Always pass an initial value when empty input is valid.

? What must the reducer callback return?
- Nothing; `reduce` updates the accumulator itself
+ The next accumulator value
- The current item
> Whatever the callback returns becomes the accumulator for the next item.

? What does this return?
```js
[{ p: 2, q: 3 }, { p: 1, q: 4 }].reduce((s, l) => s + l.p * l.q, 0)
```
- `7`
- `24`
+ `10`
> `2 * 3` plus `1 * 4` is `6 + 4`, which is `10`.
