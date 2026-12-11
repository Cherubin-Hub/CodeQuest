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
=== quiz
? What happens when this runs?
```js
const maxHearts = 5;
maxHearts = 6;
```
- `maxHearts` becomes `6`
- `maxHearts` stays `5` silently
+ It throws a `TypeError`
> A `const` can't be reassigned. Trying it throws `TypeError: Assignment to constant variable.`

? Which keyword should you use by default?
+ `const`
- `let`
- Whichever is shorter to type
> Use `const` by default, and switch to `let` only when the value has to change.

? Which value should be declared with `let` instead of `const`?
- The number of days in a week
- The name of the game
+ A score that goes up as you play
> The score changes, so it needs `let`. Values that never change fit `const`.

? What does this print?
```js
const TITLE = "Quest";
const LIVES = 3;
console.log(TITLE, LIVES);
```
- `Quest3`
+ `Quest 3`
- `TITLE LIVES`
> Reading a `const` is fine. Without quotes, `TITLE` and `LIVES` are variable names, so their values are printed with a space between.
