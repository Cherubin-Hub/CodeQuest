---
title: The Non-Null Assertion
kind: theory_practice
---
=== theory
Writing `!` after a value is a tiny assertion: "this is definitely not `null` or `undefined`". TypeScript removes `null` and `undefined` from the type and stops complaining:

```ts
const tracks = ["Intro", "Neon Rain", "Outro"];
const hit = tracks.find((t) => t.startsWith("Neon"))!; // string, not string | undefined
console.log(hit.length);
```

Like `as`, the `!` disappears when the code runs. If the value really *is* missing, you crash anyway:

```ts
const bonus = tracks.find((t) => t === "Encore")!;
console.log(bonus.length); // TypeError at runtime: reading 'length' of undefined
```

So `!` trades a compile-time warning for a possible runtime crash. A real check (`if (x === undefined)`), optional chaining `?.` or a fallback with `??` handles the missing case instead of hiding it. Keep `!` for the rare spots where you've just proven a value exists and the compiler can't see it.
=== task
`waterReport` uses `!` and crashes when a plant isn't in the garden. Remove the `!` and handle the missing plant: if `findPlant` returns `undefined`, return `No plant called <name>`. Keep the other two messages as they are.

The program should print:
`Water the basil`
`mint is fine`
`No plant called rose`
=== hint
Drop the `!`, then add `if (plant === undefined) { return ... }` before using `plant`. TypeScript will tell you if you forgot the check.
=== starter
interface Plant {
  name: string;
  thirsty: boolean;
}

const garden: Plant[] = [
  { name: "basil", thirsty: true },
  { name: "mint", thirsty: false },
];

function findPlant(name: string): Plant | undefined {
  return garden.find((p) => p.name === name);
}

function waterReport(name: string): string {
  const plant = findPlant(name)!;
  return plant.thirsty ? `Water the ${plant.name}` : `${plant.name} is fine`;
}

console.log(waterReport("basil"));
console.log(waterReport("mint"));
console.log(waterReport("rose"));
=== solution
interface Plant {
  name: string;
  thirsty: boolean;
}

const garden: Plant[] = [
  { name: "basil", thirsty: true },
  { name: "mint", thirsty: false },
];

function findPlant(name: string): Plant | undefined {
  return garden.find((p) => p.name === name);
}

function waterReport(name: string): string {
  const plant = findPlant(name);
  if (plant === undefined) {
    return `No plant called ${name}`;
  }
  return plant.thirsty ? `Water the ${plant.name}` : `${plant.name} is fine`;
}

console.log(waterReport("basil"));
console.log(waterReport("mint"));
console.log(waterReport("rose"));
=== tests
output | Handles the missing rose | Water the basil\nmint is fine\nNo plant called rose
nocode | No non-null assertion left | /[\w)\]]!(?!=)/
expr | Works for any missing plant | waterReport("orchid") === "No plant called orchid"
typeok | waterReport still returns a string | const report: string = waterReport("basil");
