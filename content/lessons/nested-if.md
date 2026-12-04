---
title: Nested if
kind: theory_practice
---
=== theory
You can put an `if` **inside** another `if`. The inner check only runs when the outer condition is true, which is perfect for decisions that come in stages.

```js
const hasTicket = true;
const age = 15;

if (hasTicket) {
  if (age >= 16) {
    console.log("Enjoy the late-night show!");
  } else {
    console.log("Enjoy the matinee!");
  }
} else {
  console.log("Please buy a ticket first.");
}
// Enjoy the matinee!
```

Think of it as a series of doors: you only reach the second door after getting through the first one.

Tip: indent each level so you can see which `else` belongs to which `if`. If the nesting gets more than two or three levels deep, try combining conditions with `&&` instead.
=== task
A player wants to open the treasure vault.

- If `hasKey` is `true`:
  - if `level` is at least `20`, set `message` to `"Vault opened!"`
  - otherwise set `message` to `"Key accepted, but you need level 20."`
- If `hasKey` is `false`, set `message` to `"You need a key."`

Use a **nested** `if` and print `message`. With the starter values the output is:
`Key accepted, but you need level 20.`
=== hint
Declare `let message;` first. Put `if (level >= 20) { ... } else { ... }` inside `if (hasKey) { ... }`.
=== starter
const hasKey = true;
const level = 14;
// Your code here

=== solution
const hasKey = true;
const level = 14;
let message;
if (hasKey) {
  if (level >= 20) {
    message = "Vault opened!";
  } else {
    message = "Key accepted, but you need level 20.";
  }
} else {
  message = "You need a key.";
}
console.log(message);
=== tests
code | Uses a nested if | /if\s*\([^)]*\)\s*\{[^}]*if\s*\(/
expr | message is correct | message === 'Key accepted, but you need level 20.'
output | Prints the vault message | Key accepted, but you need level 20.
