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
=== quiz
? What does this print?
```js
const double = (n) => n * 2;
console.log(double(4));
```
- `4`
+ `8`
- `undefined`
> With no braces, the single expression `n * 2` is returned automatically.

? What does this print?
```js
const double = (n) => {
  n * 2;
};
console.log(double(4));
```
- `8`
+ `undefined`
- An error
> With braces, you need an explicit `return`. Without it, the function returns `undefined`.

? Which arrow function returns a greeting?
+ ``const greet = (name) => `Hi, ${name}!`;``
- ``const greet = (name) => { `Hi, ${name}!` };``
- ``const greet = name => return `Hi, ${name}!`;``
> The short form drops both the braces and `return`. Writing `return` without braces is a syntax error.

? What does this print?
```js
const isEven = (n) => n % 2 === 0;
console.log(isEven(7), isEven(10));
```
- `true false`
+ `false true`
- `1 0`
> The comparison itself is returned: 7 leaves a remainder, 10 doesn't.

? What does this print?
```js
const add = (a, b) => a + b;
console.log(add(2, 5));
```
- `25`
+ `7`
- `a + b`
> Arrow functions can take several parameters, listed in the parentheses.
