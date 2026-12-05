---
title: Hello, TypeScript!
kind: theory_practice
---
=== theory
**TypeScript** is JavaScript with **types**. You write the same code you already know, plus small labels that say what kind of value each thing holds:

```ts
const shipName: string = "Comet";
let fuel: number = 80;
```

The `: string` and `: number` parts are **type annotations**. Before your code runs, the TypeScript compiler checks every line against them. If you later write `fuel = "full"`, it stops you with a **type error**, so the bug never reaches your players.

When the check passes, the types are removed and plain JavaScript runs. That's why `console.log` works exactly as before.

In CodeQuest, pressing **Run** first type-checks your code. Type errors appear in the Console with their line number, and your code only runs once they're fixed.
=== task
Add type annotations to both variables: `playerName` is a `string` and `level` is a `number`. Keep the values `"Nova"` and `1`, so the program prints `Nova is level 1`.
=== hint
Put the type after the name and a colon: `const playerName: string = ...`.
=== starter
// Add a type annotation to each variable
const playerName = "Nova";
let level = 1;

console.log(`${playerName} is level ${level}`);
=== solution
const playerName: string = "Nova";
let level: number = 1;

console.log(`${playerName} is level ${level}`);
=== tests
output | Prints the greeting | Nova is level 1
code | playerName is annotated as a string | /playerName\s*:\s*string/
code | level is annotated as a number | /level\s*:\s*number/
typeerror | level can't hold text | level = "two";
