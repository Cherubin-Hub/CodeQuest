---
title: Separate a Return Value from Console Output
kind: theory_practice
---
=== theory
console.log is an observation tool; return sends a result back to the caller. A function that only logs its answer returns undefined. Keep calculations reusable by returning values, then print them at the call site. This makes the same calculation usable in a browser interface, another function, or an automated test.
=== task
Repair double(number) so it returns twice the number. Print double(6) once from outside the function.
=== hint
Replace the internal console.log with return, then call console.log outside.
=== starter
function double(number){console.log(number*2);}
// Print the returned result here.
=== solution
function double(number) {
    return number * 2;
}
console.log(double(6));
=== tests
expr | Returns reusable values | double(4)===8&&double(0)===0&&double(-2)===-4
output | Prints only the requested result | 12

=== quiz
? What does this print?
```js
function five() {
  console.log(5);
}
const result = five();
console.log(result);
```
- `5`, then `5`
+ `5`, then `undefined`
- Only `undefined`
> `five()` logs `5`, but it has no `return`, so `result` is `undefined`.

? What does this program print?
```js
function triple(n) {
  return n * 3;
}
triple(2);
```
- `6`
+ Nothing
- `undefined`
> `return` sends the value back to the caller, but nothing logs it.

? Why is returning a value better than logging it inside the function?
- Return values are printed automatically
+ The caller can reuse the result: show it, test it or pass it on
- `console.log` doesn't work inside functions
> A returned value can be used anywhere; a logged value can only be read on screen.

? Which call prints the result of a `double` function that returns `number * 2`?
- `double(console.log(6))`
- `return double(6)`
+ `console.log(double(6))`
> Call the function first, then pass its returned value to `console.log`.
