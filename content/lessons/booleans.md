---
title: Booleans
kind: theory_practice
---
=== theory
A **boolean** has only two possible values: `true` or `false`. They answer yes/no questions:

```js
const isLoggedIn = true;
const hasFinishedCourse = false;
```

Use `typeof` to check what type a value is:

```js
console.log(typeof true);    // boolean
console.log(typeof 42);      // number
console.log(typeof "hello"); // string
```

Booleans will become very important when we start making decisions with `if`.
=== task
Create a variable `isLearning` set to `true` and `isBored` set to `false`.

Then print the **type** of `isLearning` using `typeof`.
=== hint
`console.log(typeof isLearning);`
=== starter
// Your code here

=== solution
const isLearning = true;
const isBored = false;
console.log(typeof isLearning);
=== tests
expr | isLearning is true | isLearning === true
expr | isBored is false | isBored === false
output | Prints boolean | boolean
=== quiz
? Which values can a boolean have?
- Any number
+ Only `true` or `false`
- `"yes"` or `"no"`
> A boolean answers a yes/no question with exactly one of two values: `true` or `false`.

? What does this print?
```js
console.log(typeof true);
```
- `true`
+ `boolean`
- `string`
> `typeof` tells you the type of a value. `true` is a boolean.

? Which of these is a boolean?
- `"true"`
- `0`
+ `false`
> `false` without quotes is a boolean. `"true"` in quotes is a string.

? What does this print?
```js
console.log(typeof "false");
```
- `boolean`
- `false`
+ `string`
> The quotes make `"false"` a string, even though the text looks like a boolean.
