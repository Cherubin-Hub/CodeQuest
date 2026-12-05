---
title: Function Types
kind: theory_practice
---
=== theory
Functions are values in JavaScript, so they need types too. A **function type** looks like an arrow function with types instead of code:

```ts
let toCelsius: (fahrenheit: number) => number;
toCelsius = (f) => Math.round((f - 32) / 1.8);  // f is a number
```

Read `(fahrenheit: number) => number` as "takes a number, returns a number". The parameter name is just a label; only the types count.

Function types shine for **callbacks**: parameters that are functions.

```ts
function forecast(temps: number[], convert: (f: number) => number) {
  return temps.map(convert);
}
forecast([50, 68], toCelsius);              // ✓
forecast([50, 68], (f) => `${f} degrees`);  // ✗ returns a string, not a number
```

Notice the inline callback `(f) => ...` needs no annotation: TypeScript already knows `f` is a number from the function type.
=== task
Finish the rocket speed booster:

1. Annotate `toWarp` with the function type `(speed: number) => number`.
2. Annotate the `boost` parameter of `boostAll` with the same function type, and give `boostAll` the return type `number[]`.

The program should print:
```
[ 10, 20, 30 ]
[ 6, 9 ]
```
=== hint
`const toWarp: (speed: number) => number = (speed) => speed * 10;`
=== starter
// Annotate toWarp with a function type
const toWarp = (speed) => speed * 10;

// Type the boost callback and the return value
function boostAll(speeds: number[], boost) {
  return speeds.map(boost);
}

console.log(boostAll([1, 2, 3], toWarp));
console.log(boostAll([5, 8], (s) => s + 1));
=== solution
const toWarp: (speed: number) => number = (speed) => speed * 10;

function boostAll(speeds: number[], boost: (speed: number) => number): number[] {
  return speeds.map(boost);
}

console.log(boostAll([1, 2, 3], toWarp));
console.log(boostAll([5, 8], (s) => s + 1));
=== tests
output | Prints the boosted speeds | [ 10, 20, 30 ]\n[ 6, 9 ]
code | toWarp has a function type | /toWarp\s*:\s*\(\s*\w+\s*:\s*number\s*\)\s*=>\s*number/
code | boost has a function type | /boost\s*:\s*\(\s*\w+\s*:\s*number\s*\)\s*=>\s*number/
typeerror | The callback must return a number | boostAll([1], (s) => "fast");
typeerror | The callback must accept a number | boostAll([1], (s: string) => 1);
