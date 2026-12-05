---
title: Optional and Default Parameters
kind: theory_practice
---
=== theory
In TypeScript, every parameter is required unless you say otherwise. Two ways to relax that:

```ts
function brew(drink: string, shots: number = 1, milk?: string) {
  if (milk) {
    return `${drink} x${shots} with ${milk}`;
  }
  return `${drink} x${shots}`;
}

brew("Espresso");               // shots is 1, milk is undefined
brew("Latte", 2, "oat");
```

- **Default value** (`shots: number = 1`): if the caller leaves it out, the default is used. Inside the function it's always a `number`.
- **Optional** (`milk?: string`): the caller may leave it out, so inside the function it might be `undefined`. TypeScript makes you check before using it: `milk.toUpperCase()` without the `if` is an error (`'milk' is possibly 'undefined'`).

Optional and default parameters must come after the required ones.
=== task
Make `sneakerLabel` flexible:

- `size` gets a default value of `42`.
- `color` becomes optional (`color?: string`).
- Return `"<model>, size <size>, <color>"` when a color is given, otherwise `"<model>, size <size>"`.

The program should print:
```
Cloud Runner, size 42
Street Hopper, size 38
Trail Blazer, size 44, teal
```
=== hint
Use `size: number = 42` and `color?: string`, then `if (color) { ... }` before building the longer label.
=== starter
// Give size a default of 42 and make color optional
function sneakerLabel(model: string, size: number, color: string): string {
  return `${model}, size ${size}, ${color}`;
}

console.log(sneakerLabel("Cloud Runner"));
console.log(sneakerLabel("Street Hopper", 38));
console.log(sneakerLabel("Trail Blazer", 44, "teal"));
=== solution
function sneakerLabel(model: string, size: number = 42, color?: string): string {
  if (color) {
    return `${model}, size ${size}, ${color}`;
  }
  return `${model}, size ${size}`;
}

console.log(sneakerLabel("Cloud Runner"));
console.log(sneakerLabel("Street Hopper", 38));
console.log(sneakerLabel("Trail Blazer", 44, "teal"));
=== tests
output | Prints all three labels | Cloud Runner, size 42\nStreet Hopper, size 38\nTrail Blazer, size 44, teal
code | color is optional | /color\s*\?\s*:\s*string/
expr | size defaults to 42 | sneakerLabel("Mini") === "Mini, size 42"
typeok | Model alone is enough | sneakerLabel("Mini");
typeerror | size must still be a number | sneakerLabel("Mini", "42");
