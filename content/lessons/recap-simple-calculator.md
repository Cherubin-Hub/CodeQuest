---
title: Recap: Simple Calculator
kind: mastery
---
=== theory
You can now make your programs choose: `if` / `else` for two paths, `else if` for many, nested `if` for decisions in stages, and `switch` for matching one value against exact options (don't forget `break` and `default`!). Let's build the brain of a tiny calculator that also guards against dividing by zero.
=== task
Given two numbers `a` and `b` and an `operator` string, use a `switch` (or `if` / `else if`) to create a variable `result`:

- `"+"` → the sum
- `"-"` → the difference `a - b`
- `"*"` → the product
- `"/"` → `a / b`, **but** if `b` is `0`, set `result` to the string `"Cannot divide by zero"`
- any other operator → the string `"Unknown operator"`

Finally print `result`.

With the starter values (`a = 18`, `b = 4`, `operator = "/"`) the output is `4.5`.
=== hint
Inside `case "/":` add a nested check: `if (b === 0) { ... } else { ... }`, then `break;`.
=== starter
const a = 18;
const b = 4;
const operator = "/";
let result;
// Your code here

=== solution
const a = 18;
const b = 4;
const operator = "/";
let result;
switch (operator) {
  case "+":
    result = a + b;
    break;
  case "-":
    result = a - b;
    break;
  case "*":
    result = a * b;
    break;
  case "/":
    if (b === 0) {
      result = "Cannot divide by zero";
    } else {
      result = a / b;
    }
    break;
  default:
    result = "Unknown operator";
}
console.log(result);
=== tests
code | Handles + - and * | /["']\+["'][\s\S]*["']-["'][\s\S]*["']\*["']/
code | Checks for division by zero | /b\s*===?\s*0|0\s*===?\s*b|b\s*!==?\s*0/
code | Has both error messages | /Cannot divide by zero[\s\S]*Unknown operator|Unknown operator[\s\S]*Cannot divide by zero/
expr | result is 4.5 | result === 4.5
output | Prints 4.5 | 4.5
