---
title: Constants with const
kind: theory_practice
---
=== theory
Some values should never change. Declare those with `const`:

```js
const maxHearts = 5;
maxHearts = 6; // ❌ TypeError: Assignment to constant variable.
```

A good rule of thumb: **use `const` by default**, and switch to `let` only when you know the value needs to change.
=== task
Declare a constant `GAME_NAME` with the value `"CodeQuest"` and a constant `MAX_LEVEL` with the value `50`.

Print them in one `console.log` so the output is:

```
CodeQuest 50
```
=== hint
`console.log(GAME_NAME, MAX_LEVEL);`
=== starter
// Declare two constants

=== solution
const GAME_NAME = "CodeQuest";
const MAX_LEVEL = 50;
console.log(GAME_NAME, MAX_LEVEL);
=== tests
code | Uses const for GAME_NAME | /const\s+GAME_NAME\s*=/
code | Uses const for MAX_LEVEL | /const\s+MAX_LEVEL\s*=/
output | Prints "CodeQuest 50" | CodeQuest 50
