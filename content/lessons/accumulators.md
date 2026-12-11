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
=== quiz
? What does this print?
```js
let total = 0;
for (let day = 1; day <= 3; day++) {
  total += 10;
}
console.log(total);
```
- `10`
+ `30`
- `13`
> The loop runs 3 times, adding 10 each time.

? What does this print?
```js
let sum = 0;
for (let i = 1; i <= 4; i++) {
  sum += i;
}
console.log(sum);
```
- `4`
- `5`
+ `10`
> `sum` collects 1 + 2 + 3 + 4 = 10.

? What's a good starting value when you build up a string?
- `0`
+ `""` (an empty string)
- `null`
> Start empty, then add to it. Starting with `0` would put a `0` at the front of your string.

? What does this print?
```js
let stars = "";
for (let i = 0; i < 3; i++) {
  stars += "*";
}
console.log(stars);
```
+ `***`
- `*`
- `3`
> Each round adds one `*` to the end of the string.

? What's wrong here if you want the total of all rounds?
```js
for (let i = 1; i <= 3; i++) {
  let total = 0;
  total += i;
}
```
- `+=` doesn't work with numbers
+ `total` is reset to `0` every round, and it isn't visible after the loop
- The loop should start at `0`
> Declare the accumulator **before** the loop so it keeps its value between rounds.
