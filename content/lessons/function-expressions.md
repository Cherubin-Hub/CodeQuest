---
title: Function Expressions
kind: theory_practice
---
=== theory
So far you've **declared** functions with `function name() {}`. You can also create a function and store it in a variable. That's a **function expression**:

```js
const brewCoffee = function (cups) {
  return `Brewing ${cups} cup(s) of coffee...`;
};

console.log(brewCoffee(2)); // Brewing 2 cup(s) of coffee...
```

You call it the same way, using the variable name. Note the `;` at the end, because it's an assignment.

The big beginner difference is **hoisting**: JavaScript reads function *declarations* before running your code, so you can call them even above the line where they're written. A function *expression* only exists once that line has run:

```js
sayHi();           // works: declarations are hoisted
function sayHi() { console.log("Hi!"); }

sayBye();          // error! sayBye isn't ready yet
const sayBye = function () { console.log("Bye!"); };
```

Tip: define function expressions **before** you use them.
=== task
Create a **function expression** stored in `const xpForLevel`. It takes a `level` and **returns** `level * level * 10` (the XP needed to reach that level).

Then print `xpForLevel(3)` and `xpForLevel(5)` on separate lines.

Expected output:

```
90
250
```
=== hint
`const xpForLevel = function (level) { return level * level * 10; };`
=== starter
// Your code here: const xpForLevel = function ...

=== solution
const xpForLevel = function (level) {
  return level * level * 10;
};

console.log(xpForLevel(3));
console.log(xpForLevel(5));
=== tests
code | Uses a function expression | /const\s+xpForLevel\s*=\s*function/
expr | xpForLevel(3) returns 90 | xpForLevel(3) === 90
expr | Works for other levels | xpForLevel(1) === 10 && xpForLevel(10) === 1000
output | Prints both results | 90\n250
=== quiz
? What is a function expression?
- A function with no body
+ A function created and stored in a variable
- A function that can only return numbers
> For example `const greet = function () { ... };` stores the function in `greet`.

? What does this print?
```js
const brew = function (cups) {
  return `Brewing ${cups} cups`;
};
console.log(brew(2));
```
+ `Brewing 2 cups`
- `Brewing cups cups`
- `undefined`
> You call it with the variable name, just like a declared function.

? What happens when this runs?
```js
sayBye();
const sayBye = function () {
  console.log("Bye!");
};
```
- It prints `Bye!`
+ It throws a `ReferenceError`
- It prints nothing and keeps going
> A function expression only exists once its line has run, so calling it earlier fails.

? What does this print?
```js
sayHi();
function sayHi() {
  console.log("Hi!");
}
```
- A `ReferenceError`
+ `Hi!`
- Nothing
> Function declarations are hoisted: JavaScript knows about them before running your code.

? Which function expression returns `level * 2`?
- `const twice = function (level) { level * 2 };`
+ `const twice = function (level) { return level * 2; };`
- `const twice = function { return level * 2; };`
> A function body with braces needs `return` to send a value back, and the parameter goes in `( )`.
