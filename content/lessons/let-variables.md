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
