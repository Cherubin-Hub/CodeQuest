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
=== quiz
? Which symbol starts a single-line comment in JavaScript?
- `#`
+ `//`
- `<!--`
- `**`
> `//` turns the rest of the line into a comment. `#` is used in other languages like Python.

? What does this print?
```js
// console.log("A");
console.log("B"); // console.log("C");
```
- `A` and then `B`
+ `B`
- `B C`
- Nothing at all
> Everything after `//` on a line is ignored, so only `console.log("B")` runs.

? How do you write a comment that spans several lines?
- `// ... //`
+ `/* ... */`
- `<!-- ... -->`
> Everything between `/*` and `*/` is a comment, even across many lines.

? What does "commenting out" a line of code mean?
- Deleting the line for good
+ Turning it into a comment so it no longer runs
- Printing the line as text
> Putting `//` in front switches the line off without deleting it, so you can switch it back on later.
