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
