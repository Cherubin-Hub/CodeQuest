---
title: Comments
kind: theory_practice
---
=== theory
**Comments** are notes for humans. JavaScript ignores them completely.

```js
// This is a single-line comment

/*
  This is a
  multi-line comment
*/

console.log("Comments don't run"); // a comment can follow code too
```

Use comments to explain *why* your code does something, or to temporarily switch a line off ("commenting it out").
=== task
The starter code prints two lines, but we only want the second one.

Turn the first `console.log` into a comment so only `I will be printed` is shown.
=== hint
Put `//` at the start of the first line.
=== starter
console.log("I should not be printed");
console.log("I will be printed");
=== solution
// console.log("I should not be printed");
console.log("I will be printed");
=== tests
output | Only the second line is printed | I will be printed
code | Uses a // comment | /\/\//
