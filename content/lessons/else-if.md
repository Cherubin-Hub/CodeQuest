---
title: else if
kind: theory_practice
---
=== theory
When there are more than two possibilities, chain conditions with `else if`. JavaScript checks them **top to bottom** and runs only the first one that's true:

```js
const hour = 14;

if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
// Good afternoon
```
=== task
Given `streak = 12`, create a variable `badge` using `if` / `else if` / `else`:

- `streak` of 30 or more → `"Gold"`
- `streak` of 7 or more → `"Silver"`
- anything else → `"Bronze"`

Then print `badge`.
=== hint
Declare `let badge;` first, then assign it inside each branch. Check the biggest number first!
=== starter
const streak = 12;
// Your code here

=== solution
const streak = 12;
let badge;
if (streak >= 30) {
  badge = "Gold";
} else if (streak >= 7) {
  badge = "Silver";
} else {
  badge = "Bronze";
}
console.log(badge);
=== tests
code | Uses else if | /else\s+if/
expr | badge is Silver | badge === 'Silver'
output | Prints Silver | Silver
=== quiz
? What does this print?
```js
const hour = 9;
if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
```
+ `Good morning`
- `Good morning` and `Good afternoon`
- `Good evening`
> `9 < 12` is true, so the first block runs and the rest of the chain is skipped.

? In an `if` / `else if` / `else` chain, how many blocks run?
- Every block whose condition is true
+ Only the first block whose condition is true (or `else`)
- Always the last one
> JavaScript checks top to bottom and stops at the first match.

? What does this print?
```js
const points = 50;
if (points >= 10) {
  console.log("Bronze");
} else if (points >= 40) {
  console.log("Silver");
} else {
  console.log("None");
}
```
- `Silver`
+ `Bronze`
- `Bronze` and `Silver`
> `50 >= 10` is already true, so the chain stops there. Order matters: check the biggest threshold first.

? When does the final `else` block run?
- Always, at the end
+ Only when none of the conditions above it are true
- When the first condition is true
> `else` is the fallback when nothing else matched.

? What does this print?
```js
const temp = 25;
if (temp > 30) {
  console.log("Hot");
} else if (temp > 20) {
  console.log("Warm");
} else {
  console.log("Cold");
}
```
- `Hot`
+ `Warm`
- `Cold`
> `25 > 30` is false, so the next check runs: `25 > 20` is true.
