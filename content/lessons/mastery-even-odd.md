---
title: Mastery Challenge
kind: mastery
---
=== theory
🎲 **Dice game.** In this game a player rolls two dice. The total decides what happens next.

You'll need the modulo operator and a comparison (`===` checks whether two values are equal and gives a boolean).
=== task
Given `die1 = 4` and `die2 = 5`:

- `total` → the sum of both dice
- `isEven` → a **boolean**: `true` if `total` is even, otherwise `false` (use `%` and `===`)
- `remainder` → what's left over when `total` is divided by `4`

Print exactly:

```
Total: 9
Even: false
Remainder: 1
```
=== hint
`const isEven = total % 2 === 0;`
=== starter
const die1 = 4;
const die2 = 5;
// Your code here

=== solution
const die1 = 4;
const die2 = 5;
const total = die1 + die2;
const isEven = total % 2 === 0;
const remainder = total % 4;
console.log(`Total: ${total}`);
console.log(`Even: ${isEven}`);
console.log(`Remainder: ${remainder}`);
=== tests
expr | total is 9 | total === 9
expr | isEven is the boolean false | isEven === false
expr | remainder is 1 | remainder === 1
code | Checks evenness with % 2 | /%\s*2/
output | Prints all three lines | Total: 9\nEven: false\nRemainder: 1
