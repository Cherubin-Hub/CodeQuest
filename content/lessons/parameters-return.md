---
title: Parameters & return
kind: theory_practice
---
=== theory
**Parameters** let you pass information into a function. `return` sends a result back out:

```js
function add(a, b) {
  return a + b;
}

const result = add(2, 3);
console.log(result); // 5
```

`return` also **ends** the function immediately — any code after it in the same block won't run.

There's a big difference between printing and returning: `console.log` shows a value to a human, while `return` hands it back to the code that called the function so it can be used again.
=== task
Write a function `xpForLessons(lessons, xpPerLesson)` that **returns** the total XP (lessons times XP per lesson).

Then print the result of `xpForLessons(4, 15)`.
=== hint
`return lessons * xpPerLesson;`
=== starter
// Write xpForLessons here

=== solution
function xpForLessons(lessons, xpPerLesson) {
  return lessons * xpPerLesson;
}

console.log(xpForLessons(4, 15));
=== tests
expr | xpForLessons(4, 15) returns 60 | xpForLessons(4, 15) === 60
expr | xpForLessons(10, 25) returns 250 | xpForLessons(10, 25) === 250
expr | xpForLessons(0, 10) returns 0 | xpForLessons(0, 10) === 0
code | Uses return | /return/
output | Prints 60 | 60
=== quiz
? What does this print?
```js
function add(a, b) {
  return a + b;
}
const result = add(2, 3);
console.log(result);
```
- `23`
+ `5`
- `undefined`
> `2` and `3` go into `a` and `b`, and `return` hands back their sum.

? What does this print?
```js
function shout(word) {
  return word + "!";
  console.log("never");
}
console.log(shout("Go"));
```
+ `Go!`
- `Go!` and `never`
- `never`
> `return` ends the function immediately, so the line after it never runs.

? What does this print?
```js
function double(n) {
  console.log(n * 2);
}
const x = double(4);
console.log(x);
```
- `8` and `8`
+ `8` and `undefined`
- `undefined`
> `double` prints `8` but doesn't `return` anything, so `x` is `undefined`.

? What's the difference between `console.log` and `return`?
- They do the same thing
+ `console.log` shows a value to a human; `return` hands it back to the calling code
- `return` prints in bold
> Only a returned value can be stored in a variable or used in more calculations.

? In `function area(width, height)`, what are `width` and `height`?
- Global variables
+ Parameters
- Return values
> Parameters are the names for the values passed in when the function is called.
