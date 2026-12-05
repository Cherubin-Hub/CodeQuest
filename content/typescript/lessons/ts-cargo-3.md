---
title: Step 3: Fragile and Fixed
kind: theory_practice
xp: 15
---
=== theory
Two new rules from the dock crew:

1. A crate's `id` is stamped on at loading and must **never change**. Mark it `readonly`, and any later `crate.id = ...` becomes a type error.
2. Some crates are **fragile**, but most aren't. An optional property (`fragile?: boolean`) lets you set it only where it matters.

```ts
interface Parcel {
  readonly trackingCode: string;
  express?: boolean;
}
```

Remember that an optional property may be `undefined`, so compare it explicitly (`p.express === true`) or check it before relying on it.
=== task
Update the `Crate` interface: make `id` **readonly** and add an optional `fragile` property of type `boolean`. Mark the **Oxygen tanks** crate as `fragile: true`.

Then, below the `// Step 3` comment, write `fragileLabels(crates: Crate[]): string[]` that returns the labels of the crates whose `fragile` is `true`, and print them:

```ts
console.log(`Fragile: ${fragileLabels(hold).join(", ")}`);
```

The program should print:

`Crates loaded: 3`
`Total weight: 225 kg`
`Crate 2: Oxygen tanks`
`Fragile: Oxygen tanks`
=== hint
`crates.filter((c) => c.fragile === true).map((c) => c.label)`
=== starter
interface Crate {
  id: number;
  label: string;
  kg: number;
}

const hold: Crate[] = [
  { id: 1, label: "Moon rocks", kg: 120 },
  { id: 2, label: "Oxygen tanks", kg: 80 },
  { id: 3, label: "Space noodles", kg: 25 },
];

console.log(`Crates loaded: ${hold.length}`);

function totalWeight(crates: Crate[]): number {
  return crates.reduce((sum, c) => sum + c.kg, 0);
}

function crateLabel(crates: Crate[], id: number): string {
  const crate = crates.find((c) => c.id === id);
  return crate ? crate.label : "Unknown crate";
}

console.log(`Total weight: ${totalWeight(hold)} kg`);
console.log(`Crate 2: ${crateLabel(hold, 2)}`);

// Step 3: update Crate (readonly id, optional fragile), mark the oxygen tanks, then write fragileLabels
=== solution
interface Crate {
  readonly id: number;
  label: string;
  kg: number;
  fragile?: boolean;
}

const hold: Crate[] = [
  { id: 1, label: "Moon rocks", kg: 120 },
  { id: 2, label: "Oxygen tanks", kg: 80, fragile: true },
  { id: 3, label: "Space noodles", kg: 25 },
];

console.log(`Crates loaded: ${hold.length}`);

function totalWeight(crates: Crate[]): number {
  return crates.reduce((sum, c) => sum + c.kg, 0);
}

function crateLabel(crates: Crate[], id: number): string {
  const crate = crates.find((c) => c.id === id);
  return crate ? crate.label : "Unknown crate";
}

console.log(`Total weight: ${totalWeight(hold)} kg`);
console.log(`Crate 2: ${crateLabel(hold, 2)}`);

function fragileLabels(crates: Crate[]): string[] {
  return crates.filter((c) => c.fragile === true).map((c) => c.label);
}

console.log(`Fragile: ${fragileLabels(hold).join(", ")}`);
=== tests
output | Prints the fragile crates too | Crates loaded: 3\nTotal weight: 225 kg\nCrate 2: Oxygen tanks\nFragile: Oxygen tanks
typeerror | A crate's id can't be changed | hold[0].id = 7;
typeok | A crate can be marked fragile | const glass: Crate = { id: 6, label: "Glass domes", kg: 4, fragile: true };
typeok | fragile can be left out | const socks: Crate = { id: 7, label: "Socks", kg: 2 };
expr | fragileLabels picks only fragile crates | fragileLabels([{ id: 1, label: "a", kg: 1, fragile: true }, { id: 2, label: "b", kg: 1 }, { id: 3, label: "c", kg: 1, fragile: true }]).join() === "a,c"
