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
=== quiz
? What does this print?
```js
const hearts = 0;
if (hearts > 0) {
  console.log("Keep playing!");
} else {
  console.log("Game over");
}
```
- `Keep playing!`
+ `Game over`
- Both lines
> `0 > 0` is false, so the `else` block runs.

? Where does the condition of an `if` go?
+ Inside parentheses `( )`
- Inside curly braces `{ }`
- After the `else`
> The condition goes in `( )`, and the code to run goes in `{ }`.

? When does the `else` block run?
- Always, after the `if` block
- Only if there is no `if`
+ Only when the `if` condition is false
> Exactly one of the two blocks runs: `if` when true, `else` when false.

? Which line is a correctly written `if`?
- `if score > 10 { console.log("High"); }`
+ `if (score > 10) { console.log("High"); }`
- `if (score > 10) console.log("High") else;`
> The condition needs parentheses, and the block goes in curly braces.

? What does this print?
```js
const coins = 5;
if (coins >= 5) {
  console.log("Buy");
} else {
  console.log("Save");
}
```
+ `Buy`
- `Save`
- Nothing
> `5 >= 5` is true, so the `if` block runs and the `else` block is skipped.
