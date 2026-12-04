---
title: if / else
kind: theory_practice
---
=== theory
`if` runs a block of code **only when a condition is true**. `else` runs when it's false:

```js
const hearts = 0;

if (hearts > 0) {
  console.log("Keep playing!");
} else {
  console.log("Game over");
}
```

The condition goes in parentheses `( )`, and the code to run goes in curly braces `{ }`.
=== task
Given `energy = 3`:

- if `energy` is greater than `0`, print `Ready to code!`
- otherwise print `Time for a break`

Your code must use `if` and `else`.
=== hint
`if (energy > 0) { ... } else { ... }`
=== starter
const energy = 3;
// Your code here

=== solution
const energy = 3;
if (energy > 0) {
  console.log("Ready to code!");
} else {
  console.log("Time for a break");
}
=== tests
code | Uses if | /if\s*\(/
code | Uses else | /else/
output | Prints Ready to code! | Ready to code!
