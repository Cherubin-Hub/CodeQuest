---
title: do...while Loops
kind: theory_practice
---
=== theory
A `while` loop checks its condition **before** each round, so it might never run at all. A **do...while** loop flips that around: it runs the body **first** and checks the condition **after**. That means the body always runs **at least once**.

```js
let lives = 0;

do {
  console.log("Game over screen shown!");
} while (lives > 0);
// Prints once, even though lives is 0
```

| Loop | Condition checked | Minimum runs |
| --- | --- | --- |
| `while` | before each round | 0 |
| `do...while` | after each round | 1 |

Don't forget the semicolon after `while (...)` at the end!

Use `do...while` when something must happen once before you decide whether to repeat it, like showing a menu or charging up a power meter.
=== task
Your hero's shield starts at `0`. Use a **do...while** loop to charge it:

- inside the loop, add `25` to `shield`
- then print `Shield: <shield>%`
- keep looping while `shield` is less than `100`

Expected output:

```
Shield: 25%
Shield: 50%
Shield: 75%
Shield: 100%
```
=== hint
`do { shield += 25; console.log(...); } while (shield < 100);`
=== starter
let shield = 0;

// Your code here: charge the shield with a do...while loop

=== solution
let shield = 0;

do {
  shield += 25;
  console.log(`Shield: ${shield}%`);
} while (shield < 100);
=== tests
code | Uses a do...while loop | /do\s*\{[\s\S]*\}\s*while\s*\(/
expr | Shield ends at 100 | shield === 100
output | Prints the charging steps | Shield: 25%\nShield: 50%\nShield: 75%\nShield: 100%
=== quiz
? What's the key difference between `do...while` and `while`?
- `do...while` checks the condition before each round
+ `do...while` always runs its body at least once
- `do...while` can't use variables
> It runs the body first and checks the condition after, so the minimum is one round.

? What does this print?
```js
let lives = 0;
do {
  console.log("Game over!");
} while (lives > 0);
```
- Nothing
+ `Game over!` once
- `Game over!` forever
> The body runs once before the condition is checked. `lives > 0` is false, so it stops.

? What does this print?
```js
let lives = 0;
while (lives > 0) {
  console.log("Game over!");
}
```
+ Nothing
- `Game over!` once
- `Game over!` forever
> A `while` loop checks first. The condition is false, so the body never runs.

? What does this print?
```js
let n = 0;
do {
  n += 3;
  console.log(n);
} while (n < 9);
```
- `0`, `3`, `6`
- `3`, `6`
+ `3`, `6`, `9`
> After printing `9`, the check `9 < 9` is false, so the loop ends.

? Which is the correct ending of a `do...while` loop?
- `} while (x < 5)`, with nothing after it
+ `} while (x < 5);`
- `} while x < 5;`
> The condition needs parentheses, and you should end the statement with a semicolon.
