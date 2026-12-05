---
title: Type Aliases
kind: theory_practice
---
=== theory
Writing `{ name: string; seats: number }` over and over gets old fast. A **type alias** gives a type a name you can reuse:

```ts
type Train = { name: string; seats: number; electric: boolean };

const express: Train = { name: "Silver Arrow", seats: 300, electric: true };

function canBoard(train: Train, passengers: number): boolean {
  return passengers <= train.seats;
}
```

`type Name = ...` creates no value and doesn't exist at runtime. It's purely a label for the checker. Alias names start with a capital letter by convention.

Aliases work for **any** type, not just objects: `type Minutes = number;`, `type Timetable = Train[];` or `type Stop = [string, number];`. Change the alias once, and every place that uses it updates.
=== task
The plant type is written out twice. Create a type alias `Plant` for `{ name: string; waterEvery: number; indoor: boolean }`, then use it for the `garden` array (`Plant[]`) and the `plant` parameter of `needsWater`.

The output stays the same:
```
Water the Fern
Water the Tomato
```
=== hint
Start with `type Plant = { ... };` at the top, then replace each inline object type with `Plant`.
=== starter
// Create a Plant type alias and use it below
const garden: { name: string; waterEvery: number; indoor: boolean }[] = [
  { name: "Fern", waterEvery: 3, indoor: true },
  { name: "Cactus", waterEvery: 14, indoor: true },
  { name: "Tomato", waterEvery: 1, indoor: false },
];

function needsWater(plant: { name: string; waterEvery: number; indoor: boolean }, daysDry: number): boolean {
  return daysDry >= plant.waterEvery;
}

garden.forEach((plant) => {
  if (needsWater(plant, 3)) {
    console.log(`Water the ${plant.name}`);
  }
});
=== solution
type Plant = { name: string; waterEvery: number; indoor: boolean };

const garden: Plant[] = [
  { name: "Fern", waterEvery: 3, indoor: true },
  { name: "Cactus", waterEvery: 14, indoor: true },
  { name: "Tomato", waterEvery: 1, indoor: false },
];

function needsWater(plant: Plant, daysDry: number): boolean {
  return daysDry >= plant.waterEvery;
}

garden.forEach((plant) => {
  if (needsWater(plant, 3)) {
    console.log(`Water the ${plant.name}`);
  }
});
=== tests
output | Prints the plants to water | Water the Fern\nWater the Tomato
code | garden uses Plant[] | /garden\s*:\s*Plant\[\]/
code | needsWater takes a Plant | /plant\s*:\s*Plant\b/
typeok | Plant describes a plant | const mint: Plant = { name: "Mint", waterEvery: 2, indoor: true };
typeerror | waterEvery must be a number | const mint: Plant = { name: "Mint", waterEvery: "often", indoor: true };
