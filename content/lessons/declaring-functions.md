---
title: Declaring Functions
kind: theory_practice
---
=== theory
A **function** is a reusable block of code with a name. Declare it once, then **call** it as many times as you like:

```js
function cheer() {
  console.log("You got this! 💪");
}

cheer(); // You got this! 💪
cheer(); // You got this! 💪
```

Declaring a function doesn't run it — the code inside only runs when you call it with `()`.
=== task
Declare a function called `showMenu` that prints these three lines:

```
1. Start quest
2. View profile
3. Quit
```

Then call it **once**.
=== hint
`function showMenu() { ... }` and then `showMenu();`
=== starter
// Declare showMenu here

// Call it here

=== solution
function showMenu() {
  console.log("1. Start quest");
  console.log("2. View profile");
  console.log("3. Quit");
}

showMenu();
=== tests
expr | showMenu is a function | typeof showMenu === 'function'
code | Calls showMenu() | /showMenu\(\s*\)\s*;?\s*$/m
output | Prints the menu once | 1. Start quest\n2. View profile\n3. Quit
=== quiz
? What happens when JavaScript reaches a function declaration?
- The code inside runs right away
+ The function is defined, but the code inside doesn't run yet
- It prints the function's name
> Declaring only creates the function. It runs when you call it.

? Which line **calls** a function named `cheer`?
- `function cheer`
- `cheer;`
+ `cheer();`
> The parentheses `()` are what actually run the function.

? How many lines does this print?
```js
function hi() {
  console.log("Hi!");
}
hi();
hi();
hi();
```
- 1
+ 3
- 0
> Each call runs the body again.

? What does this print?
```js
function showTitle() {
  console.log("CodeQuest");
}
```
+ Nothing
- `CodeQuest`
- `showTitle`
> The function is declared but never called, so its body never runs.

? Which is a correct function declaration?
- `function = greet() { ... }`
+ `function greet() { ... }`
- `greet function() { ... }`
> The keyword `function`, then the name, then `()` and the body in `{ }`.
