---
title: Repair a Syntax Error
kind: theory_practice
---
=== theory
A SyntaxError means JavaScript cannot parse the program. An unclosed string or parenthesis prevents even earlier lines from running. Error messages point near the problem, sometimes just after its actual location. Check matching quotes, parentheses, braces, and spelling before changing the program’s intended behavior.
=== task
Fix the missing quote and parenthesis so the program prints Ready to learn.
=== hint
The text needs matching double quotes, and console.log needs matching parentheses.
=== starter
console.log("Ready to learn;
=== solution
console.log("Ready to learn");
=== tests
output | Repaired syntax prints the message | Ready to learn
=== quiz
? What does a `SyntaxError` mean?
- The program printed the wrong text
+ JavaScript can't read (parse) the program
- A variable has the wrong value
> A syntax error means the code isn't valid JavaScript, so it can't even start running.

? Which line has a syntax error?
- `console.log("Hi");`
+ `console.log("Hi);`
- `console.log('Hi');`
> In `"Hi);` the string never closes, so JavaScript can't tell where the text ends.

? What does this program print?
```js
console.log("One");
console.log("Two";
```
- `One`, then an error
- `One` and `Two`
+ Nothing, only a `SyntaxError`
> The whole program is read before any line runs. A syntax error anywhere stops even the earlier lines.

? Which is the correct fix for `console.log("Go"`?
- `console.log("Go"`;
+ `console.log("Go");`
- `console.log("Go)";`
> The string must close with `"` and then the parenthesis with `)`.

? An error message points to line 5. Where should you look?
- Only at line 1
+ At line 5, and just before it
- At the last line of the file
> Error messages point near the problem, sometimes just after the real mistake.
