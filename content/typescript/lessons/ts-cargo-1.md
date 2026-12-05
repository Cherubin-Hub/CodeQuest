---
title: Step 1: Load the Hold
kind: theory_practice
xp: 15
---
=== theory
Welcome aboard the freighter **Stardust**! You're the new cargo officer, and over the next four steps you'll build a small, fully typed cargo manifest.

Every crate in the hold has an `id`, a `label` and a weight in `kg`. Describing that shape once with an interface means every crate you add later gets checked automatically:

```ts
interface Satellite {
  code: string;
  orbitKm: number;
}

const fleet: Satellite[] = [{ code: "SAT-1", orbitKm: 550 }];
```

`Satellite[]` means "an array where every item is a `Satellite`". Push something with the wrong shape and TypeScript refuses before the ship leaves the dock.
=== task
Declare an `interface Crate` with `id` (`number`), `label` (`string`) and `kg` (`number`). Then annotate `hold` as `Crate[]`.

Keep the three crates as they are. The program should print `Crates loaded: 3`.
=== hint
`interface Crate { id: number; label: string; kg: number; }` and `const hold: Crate[] = [...]`.
=== starter
// Declare the Crate interface here


const hold = [
  { id: 1, label: "Moon rocks", kg: 120 },
  { id: 2, label: "Oxygen tanks", kg: 80 },
  { id: 3, label: "Space noodles", kg: 25 },
];

console.log(`Crates loaded: ${hold.length}`);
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
=== tests
output | Prints the crate count | Crates loaded: 3
code | Declares an interface named Crate | /interface\s+Crate\b/
code | hold is annotated as Crate[] | /hold\s*:\s*Crate\[\]/
typeok | A correct crate can be pushed | hold.push({ id: 4, label: "Ice", kg: 90 });
typeerror | A crate with a text weight is rejected | const odd: Crate = { id: 5, label: "Ice", kg: "90" };
