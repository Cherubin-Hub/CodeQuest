---
title: Readonly and Required
kind: theory_practice
---
=== theory
Two more utility types change every property at once:

- `Readonly<T>` marks every property `readonly`, so nothing can be reassigned.
- `Required<T>` removes every `?`, so every property must be there.

```ts
type Robot = { name: string; arms?: number };

const bolt: Readonly<Robot> = { name: "Bolt" };
bolt.name = "Volt"; // ✗ Cannot assign to 'name' because it is a read-only property

const spark: Required<Robot> = { name: "Spark" }; // ✗ Property 'arms' is missing
```

They combine nicely with defaults: accept a type with optional properties, fill in the gaps, and return a `Required` version, so the rest of your code never has to check for `undefined`. Wrap it in `Readonly` and it can't be changed by accident either.
=== task
1. Change `FullTrain` to `Required<Train>`.
2. Change the return type of `buildTrain` to `Readonly<FullTrain>`.

The function already fills in defaults (`4` cars, no dining car). The program should print:
`Night Owl: 4 cars, dining true`
`{ name: 'Coastal', cars: 6, dining: false }`
=== hint
Utility types wrap the type in angle brackets: `Required<Train>`, `Readonly<FullTrain>`.
=== starter
type Train = { name: string; cars?: number; dining?: boolean };

// Fix FullTrain and the return type of buildTrain
type FullTrain = Train;

function buildTrain(train: Train): FullTrain {
  return { name: train.name, cars: train.cars ?? 4, dining: train.dining ?? false };
}

const express = buildTrain({ name: "Night Owl", dining: true });
console.log(`${express.name}: ${express.cars} cars, dining ${express.dining}`);
console.log(buildTrain({ name: "Coastal", cars: 6 }));
=== solution
type Train = { name: string; cars?: number; dining?: boolean };

type FullTrain = Required<Train>;

function buildTrain(train: Train): Readonly<FullTrain> {
  return { name: train.name, cars: train.cars ?? 4, dining: train.dining ?? false };
}

const express = buildTrain({ name: "Night Owl", dining: true });
console.log(`${express.name}: ${express.cars} cars, dining ${express.dining}`);
console.log(buildTrain({ name: "Coastal", cars: 6 }));
=== tests
output | Prints both trains | Night Owl: 4 cars, dining true\n{ name: 'Coastal', cars: 6, dining: false }
typeok | Built trains always have cars | const n: number = express.cars;
typeerror | FullTrain needs every property | const f: FullTrain = { name: "Tiny" };
typeerror | Built trains are read-only | express.cars = 10;
