---
title: Numbers
kind: theory_practice
---
=== theory
JavaScript has a single **number** type for both whole numbers and decimals:

```js
const lives = 3;
const price = 4.99;
const temperature = -12;
```

Be careful: `"5"` (a string) is not the same as `5` (a number).

```js
console.log(5 + 5);     // 10
console.log("5" + 5);   // 55 — the number is glued onto the text!
```

Convert a string to a number with `Number()`:

```js
console.log(Number("5") + 5); // 10
```
=== task
The variable `input` holds the text `"42"`.

Create a variable `answer` that holds `input` converted to a **number**, then print `answer + 8` (it should print `50`).
=== hint
`const answer = Number(input);`
=== starter
const input = "42";
// Convert input and print answer + 8

=== solution
const input = "42";
const answer = Number(input);
console.log(answer + 8);
=== tests
expr | answer is the number 42 | answer === 42
output | Prints 50 | 50
