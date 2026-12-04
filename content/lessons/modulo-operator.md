---
title: Modulo Operator
kind: theory_practice
---
=== theory
The **modulo** operator `%` gives you the **remainder** after division:

```js
console.log(10 % 3); // 1  (10 = 3 * 3 + 1)
console.log(12 % 4); // 0  (divides evenly)
console.log(7 % 10); // 7
```

It's surprisingly useful:

- `n % 2 === 0` tells you whether a number is **even**
- `minutes % 60` gives the leftover minutes after full hours
- `index % length` wraps around a list
=== task
You have `totalMinutes = 135`.

Create:

- `hours` → the number of full hours (use `Math.floor(totalMinutes / 60)`)
- `minutes` → the leftover minutes, using `%`

Print `2h 15m` using a template literal.
=== hint
`const minutes = totalMinutes % 60;`
=== starter
const totalMinutes = 135;
// Your code here

=== solution
const totalMinutes = 135;
const hours = Math.floor(totalMinutes / 60);
const minutes = totalMinutes % 60;
console.log(`${hours}h ${minutes}m`);
=== tests
expr | hours is 2 | hours === 2
expr | minutes is 15 | minutes === 15
code | Uses the % operator | /%\s*60/
output | Prints 2h 15m | 2h 15m
