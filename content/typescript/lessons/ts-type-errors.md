---
title: Reading Type Errors
kind: theory_practice
---
=== theory
A type error is TypeScript telling you, *before* anything runs, that a value doesn't fit where you put it. Each error names the line and explains the mismatch:

```
Line 2: Type 'string' is not assignable to type 'number'.
```

Read it as: "on line 2, you gave me a `string`, but this spot needs a `number`." Here's code that causes it:

```ts
let gems: number = 12;
gems = "twelve"; // ✗ a number variable can't hold text
```

The fix is almost always to make the value match the type (`gems = 13;`), not to delete the type. Types are a promise about your data, and the errors keep that promise honest.

Functions get checked too: if a function expects a `number` and you pass `"5"`, TypeScript points straight at that argument.
=== task
This loot counter has two type errors, so it doesn't run. Press **Run** to read them, then fix the values (don't change any type annotations). The program should print `Total coins: 60`.
=== hint
`"50"` and `"10"` are strings. Numbers are written without quotes.
=== starter
function addCoins(current: number, found: number): number {
  return current + found;
}

let coins: number = "50";
const total = addCoins(coins, "10");
console.log("Total coins: " + total);
=== solution
function addCoins(current: number, found: number): number {
  return current + found;
}

let coins: number = 50;
const total = addCoins(coins, 10);
console.log("Total coins: " + total);
=== tests
output | Prints the total | Total coins: 60
code | Keeps the number annotations | /coins\s*:\s*number/
typeok | coins holds a number | const check: number = coins;
typeerror | addCoins still only accepts numbers | addCoins(coins, "5");
