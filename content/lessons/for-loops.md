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
=== quiz
? What does this print?
```js
for (let i = 1; i <= 3; i++) {
  console.log("Round", i);
}
```
- `Round 0`, `Round 1`, `Round 2`
+ `Round 1`, `Round 2`, `Round 3`
- `Round 1`, `Round 2`
> `i` starts at 1, and the loop keeps going while `i <= 3`.

? In `for (let i = 0; i < 5; i++)`, when does `i < 5` get checked?
- Only once, at the start
+ Before every round
- After the loop ends
> The condition is checked before each round, and the loop stops as soon as it's false.

? How many times does this loop run?
```js
for (let i = 0; i < 4; i++) {
  console.log(i);
}
```
- 3
+ 4
- 5
> It prints `0`, `1`, `2`, `3`: four rounds. When `i` reaches 4, `i < 4` is false.

? Which loop counts **down** from 3 to 1?
- `for (let i = 3; i >= 1; i++)`
+ `for (let i = 3; i >= 1; i--)`
- `for (let i = 1; i <= 3; i--)`
> Start high, keep going while `i >= 1`, and step down with `i--`. Using `i++` here would never stop.

? What does this print?
```js
for (let i = 2; i <= 6; i += 2) {
  console.log(i);
}
console.log("End");
```
+ `2`, `4`, `6`, then `End`
- `2`, `3`, `4`, `5`, `6`, then `End`
- `2`, `End`, `4`, `End`, `6`, `End`
> The step `i += 2` jumps by 2. Code after the loop runs once, when the loop is done.
