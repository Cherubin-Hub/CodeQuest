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
