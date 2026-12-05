---
title: Return Types
kind: theory_practice
---
=== theory
A **return type** goes after the parameter list and says what the function hands back:

```ts
function tripCost(km: number, pricePerKm: number): number {
  return km * pricePerKm;
}
```

TypeScript can usually infer return types, but writing them down turns them into a promise the function body must keep. Break the promise and you get an error right inside the function, instead of a confusing one far away where the result is used:

```ts
function ticketCode(line: string): string {
  const code = line.slice(0, 3).toUpperCase();
  // ✗ forgot to return: Function lacks ending return statement...
}
```

Callers benefit too: `const cost: number = tripCost(12, 2);` is guaranteed to work.
=== task
Scale a recipe written for 2 people:

1. Give `gramsFor` the return type `number` and fix its missing `return` (it should return `(gramsForTwo / 2) * guests`).
2. Give `labelIngredient` the return type `string`.

The program should print:
```
600g flour
75g sugar
```
=== hint
Put `: number` between `)` and `{`. Then replace the last line of `gramsFor` with `return total;`.
=== starter
// Add a return type and fix the missing return
function gramsFor(gramsForTwo: number, guests: number) {
  const total = (gramsForTwo / 2) * guests;
}

// Add a return type
function labelIngredient(name: string, grams: number) {
  return `${grams}g ${name}`;
}

console.log(labelIngredient("flour", gramsFor(200, 6)));
console.log(labelIngredient("sugar", gramsFor(50, 3)));
=== solution
function gramsFor(gramsForTwo: number, guests: number): number {
  const total = (gramsForTwo / 2) * guests;
  return total;
}

function labelIngredient(name: string, grams: number): string {
  return `${grams}g ${name}`;
}

console.log(labelIngredient("flour", gramsFor(200, 6)));
console.log(labelIngredient("sugar", gramsFor(50, 3)));
=== tests
output | Prints the scaled ingredients | 600g flour\n75g sugar
code | gramsFor returns a number | /gramsFor\s*\([^)]*\)\s*:\s*number/
code | labelIngredient returns a string | /labelIngredient\s*\([^)]*\)\s*:\s*string/
expr | gramsFor(100, 4) returns 200 | gramsFor(100, 4) === 200
typeerror | labelIngredient's result is not a number | const grams: number = labelIngredient("salt", 2);
