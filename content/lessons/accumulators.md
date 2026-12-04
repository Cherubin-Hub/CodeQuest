---
title: Accumulating Values
kind: theory_practice
---
=== theory
A very common loop pattern is the **accumulator**: start with an empty value and add to it each round.

```js
let total = 0;
for (let day = 1; day <= 3; day++) {
  total += 10; // earn 10 XP per day
}
console.log(total); // 30
```

You can accumulate strings too:

```js
let stars = "";
for (let i = 0; i < 3; i++) {
  stars += "*";
}
console.log(stars); // ***
```
=== task
1. Use a loop to calculate `sum` — the sum of all numbers from `1` to `50`.
2. Use another loop to build a string `bar` made of `5` `#` characters.

Print `sum`, then `bar`, on separate lines.
=== hint
`let sum = 0; for (let i = 1; i <= 50; i++) { sum += i; }`
=== starter
let sum = 0;
let bar = "";
// Your loops here

=== solution
let sum = 0;
let bar = "";
for (let i = 1; i <= 50; i++) {
  sum += i;
}
for (let i = 0; i < 5; i++) {
  bar += "#";
}
console.log(sum);
console.log(bar);
=== tests
code | Uses a loop | /for\s*\(|while\s*\(/
expr | sum is 1275 | sum === 1275
expr | bar is ##### | bar === '#####'
output | Prints sum and bar | 1275\n#####
