---
title: Arrow Functions
kind: theory_practice
---
=== theory
**Arrow functions** are a shorter way to write functions, stored in a variable:

```js
const double = (n) => {
  return n * 2;
};
```

If the body is a single expression, you can drop the braces **and** `return` — the value is returned automatically:

```js
const double = (n) => n * 2;
const greet = (name) => `Hi, ${name}!`;

console.log(double(4));    // 8
console.log(greet("Sam")); // Hi, Sam!
```
=== task
Create two arrow functions using the short (implicit return) form:

- `square` → returns a number multiplied by itself
- `isAdult` → returns `true` if an `age` is 18 or more

Print `square(7)` and `isAdult(16)` on one line (output: `49 false`).
=== hint
`const square = (n) => n * n;`
=== starter
// Your arrow functions here

=== solution
const square = (n) => n * n;
const isAdult = (age) => age >= 18;
console.log(square(7), isAdult(16));
=== tests
code | Uses arrow functions | /=>/
nocode | Doesn't use the function keyword | /\bfunction\b/
expr | square(7) returns 49 | square(7) === 49
expr | square(-3) returns 9 | square(-3) === 9
expr | isAdult(18) returns true | isAdult(18) === true
expr | isAdult(16) returns false | isAdult(16) === false
output | Prints 49 false | 49 false
