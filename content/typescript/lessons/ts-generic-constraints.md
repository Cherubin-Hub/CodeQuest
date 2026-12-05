---
title: Generic Constraints
kind: theory_practice
---
=== theory
Inside a generic function, `T` could be *anything*, so TypeScript won't let you read properties from it:

```ts
function shout<T>(thing: T): string {
  return thing.title.toUpperCase(); // ✗ Property 'title' does not exist on type 'T'
}
```

A **constraint** says what `T` must at least have, using `extends`:

```ts
function shout<T extends { title: string }>(thing: T): string {
  return thing.title.toUpperCase();
}

shout({ title: "Space Waltz", minutes: 4 }); // ✓ has a title
shout({ minutes: 4 });                       // ✗ no title
```

Now any object with a `title` string is allowed, whatever else it has. And because the function is still generic, it can return `T` itself, keeping all the extra properties. A plain `{ title: string }` parameter would forget them.
=== task
`findByName` has a type error: it reads `item.name`, but `T` might not have one.

Add a constraint so `T` must have a `name: string` property: `findByName<T extends { name: string }>(items: T[], name: string): T | undefined`.

The program should print:
`Water the Fern every 3 days`
`Size: 42`
`undefined`
=== hint
Write `extends { name: string }` right after `T` inside the angle brackets.
=== starter
function findByName<T>(items: T[], name: string): T | undefined {
  return items.find((item) => item.name === name);
}

const plants = [
  { name: "Fern", water: 3 },
  { name: "Cactus", water: 14 },
];
const sneakers = [{ name: "Cloud Runner", size: 42 }];

const fern = findByName(plants, "Fern");
console.log(`Water the Fern every ${fern?.water} days`);
console.log(`Size: ${findByName(sneakers, "Cloud Runner")?.size}`);
console.log(findByName(sneakers, "Moon Boot"));
=== solution
function findByName<T extends { name: string }>(items: T[], name: string): T | undefined {
  return items.find((item) => item.name === name);
}

const plants = [
  { name: "Fern", water: 3 },
  { name: "Cactus", water: 14 },
];
const sneakers = [{ name: "Cloud Runner", size: 42 }];

const fern = findByName(plants, "Fern");
console.log(`Water the Fern every ${fern?.water} days`);
console.log(`Size: ${findByName(sneakers, "Cloud Runner")?.size}`);
console.log(findByName(sneakers, "Moon Boot"));
=== tests
output | Prints all three lines | Water the Fern every 3 days\nSize: 42\nundefined
code | Constrains T to have a name | /extends\s*\{\s*name\s*:\s*string/
expr | Finds the cactus | findByName(plants, "Cactus").water === 14
typeok | The result keeps its extra properties | const w: number | undefined = findByName(plants, "Cactus")?.water;
typeerror | Items without a name are rejected | findByName([{ title: "Oops" }], "Oops");
