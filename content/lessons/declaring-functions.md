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
