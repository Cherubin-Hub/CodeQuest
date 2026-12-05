---
title: Step 4: Hazards and the Manifest
kind: theory_practice
xp: 15
---
=== theory
A last-minute delivery arrives: a barrel of **comet acid**. Hazardous crates are normal crates with one extra piece of information, the kind of `hazard`. That's a perfect job for `extends`:

```ts
interface ExpressParcel extends Parcel {
  deadline: string;
}
```

Since a hazardous crate **is also a** `Crate`, it can go straight into `hold` and through every function that takes `Crate[]`. Only the functions that need the hazard ask for the more specific type.

Finally, the port authority wants a printed manifest. A function that only prints and returns nothing gets a `void` return type.
=== task
Below the `// Step 4` comment:

1. Declare `interface HazardousCrate` that **extends** `Crate` and adds `hazard` (`string`).
2. Create `const acid: HazardousCrate = { id: 4, label: "Comet acid", kg: 40, hazard: "corrosive" };` and push it into `hold`.
3. Write `printManifest(crates: Crate[]): void` that prints `=== Manifest ===`, then one line per crate like `#2 Oxygen tanks: 80 kg (fragile)` (add ` (fragile)` only for fragile crates, otherwise `#1 Moon rocks: 120 kg`), then `Total: <count> crates, <weight> kg` (use `totalWeight`).
4. Write `hazardWarning(crate: HazardousCrate): string` that returns `Warning: <label> is <hazard>`.
5. Call `printManifest(hold);` then `console.log(hazardWarning(acid));`

The full output should be:

`Crates loaded: 3`
`Total weight: 225 kg`
`Crate 2: Oxygen tanks`
`Fragile: Oxygen tanks`
`=== Manifest ===`
`#1 Moon rocks: 120 kg`
`#2 Oxygen tanks: 80 kg (fragile)`
`#3 Space noodles: 25 kg`
`#4 Comet acid: 40 kg`
`Total: 4 crates, 265 kg`
`Warning: Comet acid is corrosive`
=== hint
Inside the loop: `const note = c.fragile ? " (fragile)" : "";` then log `` `#${c.id} ${c.label}: ${c.kg} kg${note}` ``.
=== starter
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

// Step 4: HazardousCrate, the acid crate, printManifest and hazardWarning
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

interface HazardousCrate extends Crate {
  hazard: string;
}

const acid: HazardousCrate = { id: 4, label: "Comet acid", kg: 40, hazard: "corrosive" };
hold.push(acid);

function printManifest(crates: Crate[]): void {
  console.log("=== Manifest ===");
  for (const c of crates) {
    const note = c.fragile ? " (fragile)" : "";
    console.log(`#${c.id} ${c.label}: ${c.kg} kg${note}`);
  }
  console.log(`Total: ${crates.length} crates, ${totalWeight(crates)} kg`);
}

function hazardWarning(crate: HazardousCrate): string {
  return `Warning: ${crate.label} is ${crate.hazard}`;
}

printManifest(hold);
console.log(hazardWarning(acid));
=== tests
output | Prints the full manifest | Crates loaded: 3\nTotal weight: 225 kg\nCrate 2: Oxygen tanks\nFragile: Oxygen tanks\n=== Manifest ===\n#1 Moon rocks: 120 kg\n#2 Oxygen tanks: 80 kg (fragile)\n#3 Space noodles: 25 kg\n#4 Comet acid: 40 kg\nTotal: 4 crates, 265 kg\nWarning: Comet acid is corrosive
code | HazardousCrate extends Crate | /interface\s+HazardousCrate\s+extends\s+Crate\b/
code | printManifest returns void | /function\s+printManifest\s*\([^)]*\)\s*:\s*void/
typeok | A hazardous crate has every crate property plus a hazard | const fuel: HazardousCrate = { id: 5, label: "Fuel cells", kg: 10, hazard: "flammable" };
typeerror | hazardWarning needs a crate with a hazard | hazardWarning({ id: 5, label: "Fuel cells", kg: 10 });
