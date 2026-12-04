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
