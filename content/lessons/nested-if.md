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
=== quiz
? When does the inner `if` get checked?
- Always, before the outer `if`
+ Only when the outer condition is true
- Only when the outer condition is false
> The inner `if` lives inside the outer block, so it only runs if you get through the first "door".

? What does this print?
```js
const hasTicket = true;
const age = 15;
if (hasTicket) {
  if (age >= 16) {
    console.log("Late show");
  } else {
    console.log("Matinee");
  }
} else {
  console.log("Buy a ticket");
}
```
- `Late show`
+ `Matinee`
- `Buy a ticket`
> The outer check passes, then `15 >= 16` is false, so the inner `else` runs.

? What does this print?
```js
const hasTicket = false;
const age = 30;
if (hasTicket) {
  if (age >= 16) {
    console.log("Late show");
  } else {
    console.log("Matinee");
  }
} else {
  console.log("Buy a ticket");
}
```
- `Late show`
- `Late show` and `Buy a ticket`
+ `Buy a ticket`
> The outer condition is false, so the inner `if` is never checked, no matter the age.

? Why should you indent each nested level?
+ So you can see which `else` belongs to which `if`
- JavaScript requires it, or the code crashes
- It makes the code run faster
> JavaScript doesn't care about indentation, but people do. It shows the structure at a glance.

? Nesting is getting three levels deep. What's a good way to flatten it?
- Remove all the `else` blocks
+ Combine conditions with `&&`
- Use more variables named `x`
> `if (hasTicket && age >= 16)` does the same check as two nested `if`s in one line.
