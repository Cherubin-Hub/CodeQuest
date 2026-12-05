---
title: Union Types
kind: theory_practice
---
=== theory
Some values come in more than one form. A locker might be labelled `12` or `"B4"`. A **union type** says "this OR that" with a `|`:

```ts
let locker: number | string = 12;
locker = "B4";   // fine, strings are allowed too
locker = true;   // ✗ Type 'boolean' is not assignable to type 'string | number'
```

Unions work on parameters as well: `function openLocker(code: number | string)` accepts both.

There's one rule to know: with a union, TypeScript only lets you do things that work for **every** member. Template strings and `console.log` are fine for both, but this isn't:

```ts
function shout(code: number | string) {
  return code.toUpperCase(); // ✗ Property 'toUpperCase' does not exist on type 'string | number'
}
```

Numbers don't have `toUpperCase`, so TypeScript stops you. In the next lessons you'll learn how to check which member you have.
=== task
This arcade code has two type errors. Fix them by changing the types (not the values):

- `formatSeat` should accept a `number` **or** a `string` (`number | string`).
- `reward` should be able to hold a `number` **or** a `string`.

The program should print:

`Seat 14`
`Seat B7`
`Reward: 50`
`Reward: Mystery box`
=== hint
Annotate with a union: `seat: number | string` and `let reward: number | string = 50;`.
=== starter
function formatSeat(seat: number): string {
  return `Seat ${seat}`;
}

console.log(formatSeat(14));
console.log(formatSeat("B7"));

let reward = 50;
console.log(`Reward: ${reward}`);
reward = "Mystery box";
console.log(`Reward: ${reward}`);
=== solution
function formatSeat(seat: number | string): string {
  return `Seat ${seat}`;
}

console.log(formatSeat(14));
console.log(formatSeat("B7"));

let reward: number | string = 50;
console.log(`Reward: ${reward}`);
reward = "Mystery box";
console.log(`Reward: ${reward}`);
=== tests
output | Prints both seats and both rewards | Seat 14\nSeat B7\nReward: 50\nReward: Mystery box
code | reward is annotated with a union | /reward\s*:\s*(number\s*\|\s*string|string\s*\|\s*number)/
typeok | formatSeat accepts numbers and strings | formatSeat(3); formatSeat("C2");
typeerror | formatSeat rejects booleans | formatSeat(true);
typeerror | reward can't hold a boolean | reward = false;
