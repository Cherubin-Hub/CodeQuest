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
=== quiz
? What does `10 % 3` evaluate to?
- `3`
+ `1`
- `3.33`
> `%` gives the remainder: 10 = 3 × 3 + 1, so the remainder is `1`.

? What does `12 % 4` evaluate to?
+ `0`
- `3`
- `4`
> 4 divides 12 evenly, so there's nothing left over.

? What does `7 % 10` evaluate to?
- `0`
- `3`
+ `7`
> 10 fits into 7 zero times, so all of 7 is left over.

? Which expression is `true` when `n` is even?
- `n / 2 === 0`
+ `n % 2 === 0`
- `n % 2 === 1`
> Even numbers leave no remainder when divided by 2.

? What does this print?
```js
const total = 150;
console.log(Math.floor(total / 60), total % 60);
```
- `2.5 30`
+ `2 30`
- `2 0`
> 150 minutes is 2 full hours (`Math.floor` drops the .5), with 30 minutes left over.
