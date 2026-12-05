---
title: Primitive Types
kind: theory_practice
---
=== theory
The three types you'll use every day are the **primitives**:

| Type | Example values |
|---|---|
| `string` | `"Pixel Raiders"`, `'A'`, template strings |
| `number` | `42`, `3.5`, `-1` (whole numbers and decimals alike) |
| `boolean` | `true`, `false` |

```ts
let coins: number = 120;
let paused: boolean = false;
paused = "no"; // ✗ Type 'string' is not assignable to type 'boolean'.
```

Always write them in **lowercase**. `String`, `Number` and `Boolean` (capitalised) are JavaScript wrapper objects, not the types you want.

There are two rarer primitives too: `bigint` for huge whole numbers (`9007199254740993n`) and `symbol` for unique keys. You'll seldom need them, so we'll leave them there.
=== task
Annotate the arcade cabinet's variables: `gameTitle` is a `string`, `highScore` is a `number` and `isOnline` is a `boolean`. Use lowercase types and keep the values, so the program prints `Pixel Raiders | high score 9800 | online: true`.
=== hint
`const gameTitle: string = ...`, and the same pattern with `number` and `boolean`.
=== starter
// Annotate each variable with string, number or boolean
const gameTitle = "Pixel Raiders";
let highScore = 9800;
let isOnline = true;

console.log(`${gameTitle} | high score ${highScore} | online: ${isOnline}`);
=== solution
const gameTitle: string = "Pixel Raiders";
let highScore: number = 9800;
let isOnline: boolean = true;

console.log(`${gameTitle} | high score ${highScore} | online: ${isOnline}`);
=== tests
output | Prints the cabinet info | Pixel Raiders | high score 9800 | online: true
code | All three variables are annotated | /gameTitle\s*:\s*string[\s\S]*highScore\s*:\s*number[\s\S]*isOnline\s*:\s*boolean/
nocode | Uses lowercase type names | /:\s*(String|Number|Boolean)\b/
typeerror | isOnline only accepts true or false | isOnline = "yes";
