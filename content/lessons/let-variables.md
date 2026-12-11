---
title: Declaring Variables with let
kind: theory_practice
---
=== theory
A **variable** is a labelled box that stores a value so you can use it later.

Create one with `let`, give it a name, and assign a value with `=`:

```js
let score = 10;
console.log(score); // 10

score = 15;         // change the value (no "let" this time)
console.log(score); // 15
```

Variable names usually use **camelCase**: `playerName`, `totalScore`.
=== task
1. Declare a variable `level` with the value `1`.
2. Print it.
3. Change `level` to `2`.
4. Print it again.
=== hint
Only use `let` the first time. After that just write `level = 2;`.
=== starter
// Declare your variable here

=== solution
let level = 1;
console.log(level);
level = 2;
console.log(level);
=== tests
code | Declares level with let | /let\s+level\s*=/
output | Prints 1 then 2 | 1\n2
expr | level ends up as 2 | level === 2
=== quiz
? What does this print?
```js
let score = 10;
score = 15;
console.log(score);
```
- `10`
+ `15`
- `25`
> The second line replaces the value. `score` now holds `15`.

? `level` was already declared with `let`. Which line changes it to `3`?
- `let level = 3;`
+ `level = 3;`
- `3 = level;`
- `level == 3;`
> Once declared, you change a variable without `let`. Using `let level` again is an error.

? What does this print?
```js
let coins = 2;
console.log(coins);
coins = 7;
console.log(coins);
```
- `7` and `7`
+ `2` and `7`
- `2` and `2`
> The first `console.log` runs before the change, so it prints `2`. The second prints the new value `7`.

? Which variable name uses camelCase?
- `total_score`
- `TotalScore`
+ `totalScore`
- `totalscore`
> camelCase starts lowercase and capitalises each new word: `totalScore`.

? What does `=` do in `let lives = 3;`?
+ It stores the value `3` in `lives`
- It checks whether `lives` equals `3`
- It prints `lives`
> A single `=` is assignment: it puts the value on the right into the variable on the left.
