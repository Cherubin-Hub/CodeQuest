---
title: for Loops
kind: theory_practice
---
=== theory
Loops repeat code so you don't have to copy and paste. The `for` loop has three parts:

```js
for (let i = 1; i <= 3; i++) {
  console.log("Round", i);
}
// Round 1
// Round 2
// Round 3
```

1. **start** — `let i = 1` runs once at the beginning
2. **condition** — `i <= 3` is checked before every round; the loop stops when it's false
3. **step** — `i++` runs after every round
=== task
Use a `for` loop to print a countdown from `5` down to `1`, then print `Liftoff! 🚀` after the loop.
=== hint
Start at 5, keep going while `i >= 1`, and use `i--` as the step.
=== starter
// Countdown with a for loop

=== solution
for (let i = 5; i >= 1; i--) {
  console.log(i);
}
console.log("Liftoff! 🚀");
=== tests
code | Uses a for loop | /for\s*\(/
output | Counts down and lifts off | 5\n4\n3\n2\n1\nLiftoff! 🚀
