---
title: Readonly Properties
kind: theory_practice
---
=== theory
Some values should never change after an object is created: an ID, a serial number, a birthday. Mark those properties `readonly`:

```ts
type Badge = { readonly code: string; points: number };

const badge: Badge = { code: "STAR-1", points: 10 };
badge.points = 20;      // ✓ normal property
badge.code = "STAR-2";  // ✗ Cannot assign to 'code' because it is a read-only property.
```

Arrays can be locked too. A `readonly string[]` can be read and looped over, but not changed:

```ts
const days: readonly string[] = ["Mon", "Tue"];
days.push("Wed"); // ✗ Property 'push' does not exist on type 'readonly string[]'.
```

`readonly` is checked only by TypeScript; it costs nothing at runtime. It's simply a promise that no code will change the value.
=== task
1. In the `Rocket` type, make `serial` a `readonly` property (`fuel` stays changeable).
2. Make `checklist` a `readonly string[]`.

The program should print:
```
ZX-9 fuel: 100%
1. Fuel ready
2. Systems ready
3. Crew ready
```
=== hint
Write `readonly` right before the property name: `readonly serial: string`. For the array, `const checklist: readonly string[] = ...`.
=== starter
// Make serial readonly
type Rocket = { serial: string; fuel: number };

const falcon: Rocket = { serial: "ZX-9", fuel: 40 };
// Make checklist a readonly array of strings
const checklist: string[] = ["Fuel", "Systems", "Crew"];

function refuel(rocket: Rocket, amount: number): void {
  rocket.fuel += amount;
}

refuel(falcon, 60);
console.log(`${falcon.serial} fuel: ${falcon.fuel}%`);
checklist.forEach((step, i) => {
  console.log(`${i + 1}. ${step} ready`);
});
=== solution
type Rocket = { readonly serial: string; fuel: number };

const falcon: Rocket = { serial: "ZX-9", fuel: 40 };
const checklist: readonly string[] = ["Fuel", "Systems", "Crew"];

function refuel(rocket: Rocket, amount: number): void {
  rocket.fuel += amount;
}

refuel(falcon, 60);
console.log(`${falcon.serial} fuel: ${falcon.fuel}%`);
checklist.forEach((step, i) => {
  console.log(`${i + 1}. ${step} ready`);
});
=== tests
output | Prints the launch report | ZX-9 fuel: 100%\n1. Fuel ready\n2. Systems ready\n3. Crew ready
typeerror | serial can't be changed | falcon.serial = "ZX-10";
typeok | fuel can still change | falcon.fuel = 75;
typeerror | checklist can't grow | checklist.push("Snacks");
code | serial is marked readonly | /readonly\s+serial/
