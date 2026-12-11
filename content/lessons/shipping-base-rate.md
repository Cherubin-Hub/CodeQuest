---
title: Step 1: Base Rate
kind: theory_practice
xp: 15
---
=== theory
📦 Welcome to **QuestPost**, the delivery service for adventurers! Over the next four steps you'll build a shipping calculator using functions, conditionals and loops.

Every parcel starts with a **base rate** that depends on its weight. Heavier parcels jump into a higher price tier:

| Weight | Base rate |
| --- | --- |
| up to 2 kg | 6 |
| up to 5 kg | 10 |
| up to 8 kg | 15 |
| more than 8 kg | 22 |

A chain of `if` / `else if` checks the tiers from lightest to heaviest. The first one that matches wins:

```js
if (weightKg <= 2) {
  return 6;
} else if (weightKg <= 5) {
  // ...
}
```
=== task
Write a function `baseRate(weightKg)` that **returns** the base rate from the table above.

Then print the base rate for a 4 kg parcel like this:

```
Base rate for 4 kg: 10
```
=== hint
Use `console.log("Base rate for 4 kg:", baseRate(4));` (two values are joined with a space).
=== starter
// Step 1: write baseRate(weightKg) using if / else if / else

=== solution
function baseRate(weightKg) {
  if (weightKg <= 2) {
    return 6;
  } else if (weightKg <= 5) {
    return 10;
  } else if (weightKg <= 8) {
    return 15;
  } else {
    return 22;
  }
}

console.log("Base rate for 4 kg:", baseRate(4));
=== tests
expr | Light parcels cost 6 | baseRate(1) === 6 && baseRate(2) === 6
expr | Medium parcels cost 10 | baseRate(3) === 10 && baseRate(5) === 10
expr | Large parcels cost 15 | baseRate(6) === 15 && baseRate(8) === 15
expr | Heavy parcels cost 22 | baseRate(9) === 22 && baseRate(30) === 22
output | Prints the 4 kg base rate | Base rate for 4 kg: 10
=== quiz
? Using the tier table (≤2 → 6, ≤5 → 10, ≤8 → 15, more → 22), what's the base rate for a 5 kg parcel?
- `6`
+ `10`
- `15`
> "Up to 5 kg" includes 5, so `weightKg <= 5` matches.

? What does this print?
```js
function rate(kg) {
  if (kg <= 2) {
    return 6;
  } else if (kg <= 5) {
    return 10;
  } else {
    return 15;
  }
}
console.log(rate(1), rate(3));
```
- `6 6`
+ `6 10`
- `10 10`
> `1 <= 2` matches the first tier. For 3, the first check fails and `3 <= 5` matches.

? Why check the tiers from lightest to heaviest?
- JavaScript requires numbers in order
+ The first matching condition wins, so the smallest limit must come first
- It's faster for heavy parcels
> If you checked `kg <= 8` first, a 1 kg parcel would match it and get the wrong price.

? What does this print?
```js
function rate(kg) {
  if (kg <= 8) {
    return 15;
  } else if (kg <= 2) {
    return 6;
  }
  return 22;
}
console.log(rate(1));
```
- `6`
+ `15`
- `22`
> `1 <= 8` is checked first and is true, so the 2 kg tier is never reached. Order matters!

? What does `return` do inside the `if` block of `baseRate`?
+ Sends the rate back and ends the function
- Prints the rate
- Moves on to the next `else if`
> Once a tier returns, nothing else in the function runs.
