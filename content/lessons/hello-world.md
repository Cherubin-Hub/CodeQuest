---
title: Hello, World!
kind: theory_practice
---
=== theory
Every coding journey starts with the same two words: **Hello, World!**

In JavaScript we print text with `console.log()`. Whatever you put between the parentheses is shown in the console:

```js
console.log("Hi there!");
```

Text in JavaScript is called a **string** and is wrapped in quotes. Both `"double"` and `'single'` quotes work.

The semicolon `;` at the end marks the end of a statement. It's optional in most cases, but good practice.
=== task
Print exactly `Hello, World!` to the console.
=== hint
Use `console.log("...")` and copy the text exactly — capital H, capital W and the exclamation mark.
=== starter
// Write your code below

=== solution
console.log("Hello, World!");
=== tests
output | Prints "Hello, World!" | Hello, World!
=== quiz
? Which line prints `Hi` to the console?
- `console.print("Hi");`
- `log.console("Hi");`
+ `console.log("Hi");`
- `print("Hi");`
> `console.log()` is how JavaScript prints to the console. The other names don't exist.

? In JavaScript, a piece of text like `"Hello"` is called a...
+ string
- number
- comment
- console
> Text wrapped in quotes is called a string.

? Which of these is a correctly written string?
- `Hello`
- `"Hello'`
+ `'Hello'`
> Single and double quotes both work, but the opening and closing quotes must match. Without quotes, `Hello` isn't text at all.

? What does the `;` at the end of `console.log("Hi");` do?
- It prints an empty line
+ It marks the end of the statement
- It turns the line into a comment
> The semicolon ends a statement, like a full stop ends a sentence. It's often optional, but good practice.
