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
