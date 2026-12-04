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
