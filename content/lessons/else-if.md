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
