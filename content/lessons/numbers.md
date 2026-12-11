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
=== quiz
? What does this print?
```js
console.log("5" + 5);
```
- `10`
+ `55`
- An error
> `"5"` is a string, so `+` glues the number onto the text instead of adding.

? What does this print?
```js
console.log(Number("5") + 5);
```
+ `10`
- `55`
- `"105"`
> `Number("5")` turns the text into the number `5`, so `+` does real addition.

? Which of these is a number, not a string?
- `"4.99"`
+ `4.99`
- `'4.99'`
> Anything in quotes is a string. `4.99` without quotes is a number.

? How many number types does JavaScript have for whole numbers and decimals?
+ One: `number` covers both
- Two: one for whole numbers, one for decimals
- Three
> `3`, `4.99` and `-12` are all the same type: `number`.

? What does this print?
```js
const price = "20";
console.log(Number(price) + 1);
```
- `201`
+ `21`
- `NaN`
> `Number(price)` converts `"20"` to `20` first, then `20 + 1` is `21`.
