---
title: Step 2: Weigh and Find
kind: theory_practice
xp: 15
---
=== theory
The captain wants two quick answers: how heavy is the hold, and what's in crate number X?

Because `hold` is a `Crate[]`, functions can take a `Crate[]` parameter, and inside callbacks like `reduce` or `find` TypeScript already knows each item is a `Crate`, so `c.kg` is a `number` and `c.label` is a `string`.

One catch: `find` might not find anything, so its result could be missing. Check it before using it:

```ts
const crate = crates.find((c) => c.id === id);
return crate ? crate.label : "Unknown crate";
```

TypeScript notices that check and lets you read `crate.label` safely. You'll learn exactly how this works in the Unions chapter.
=== task
Below the `// Step 2` comment, write two functions:

- `totalWeight(crates: Crate[]): number` returns the sum of all `kg` values.
- `crateLabel(crates: Crate[], id: number): string` returns the label of the crate with that `id`, or `"Unknown crate"` if there isn't one.

Then add these two lines at the end:

```ts
console.log(`Total weight: ${totalWeight(hold)} kg`);
console.log(`Crate 2: ${crateLabel(hold, 2)}`);
```

The program should print:

`Crates loaded: 3`
`Total weight: 225 kg`
`Crate 2: Oxygen tanks`
=== hint
`crates.reduce((sum, c) => sum + c.kg, 0)` adds up the weights.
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

// Step 2: write totalWeight and crateLabel, then print the results
=== solution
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
=== tests
output | Prints the count, weight and crate 2 | Crates loaded: 3\nTotal weight: 225 kg\nCrate 2: Oxygen tanks
expr | totalWeight adds up any crates | totalWeight([{ id: 9, label: "a", kg: 5 }, { id: 8, label: "b", kg: 7 }]) === 12
expr | crateLabel handles a missing id | crateLabel(hold, 99) === "Unknown crate"
typeerror | totalWeight only accepts crates | totalWeight(["Moon rocks"]);
typeerror | crateLabel needs a number id | crateLabel(hold, "2");
