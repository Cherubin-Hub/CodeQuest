---
title: Index Signatures
kind: theory_practice
---
=== theory
Sometimes you don't know the property names ahead of time, only what kind of values they hold. Think of a scoreboard where any player's name can become a key. An **index signature** describes that:

```ts
interface Scoreboard {
  [player: string]: number;
}

const scores: Scoreboard = { Ada: 120, Kofi: 95 };
scores["Lin"] = 140;      // any string key is fine
scores["Rosa"] = "lots"; // ✗ Type 'string' is not assignable to type 'number'
```

Read `[player: string]: number` as "every string key maps to a number". The name `player` is just a label to make it readable.

Without the index signature, TypeScript fixes the object's shape from its starting value, so `scores["Lin"] = 140` would be an error: `Property 'Lin' does not exist`.

You can loop over such an object with `for...in` or `Object.values(...)`, and every value is a `number`.
=== task
Declare an `interface SeedStock` with an index signature: any `string` key maps to a `number`. Annotate `stock` as `SeedStock`.

Then complete `function countPackets(seeds: SeedStock): number` so it returns the sum of all the values. The program should print:

`Seed types: 3`
`Total packets: 25`
=== hint
`interface SeedStock { [seed: string]: number; }`. For the sum, `Object.values(seeds)` gives you a `number[]` you can `reduce`.
=== starter
// Declare the SeedStock interface here


const stock = { tomato: 12, basil: 5 };
stock["sunflower"] = 8;

function countPackets(seeds) {
  // ...
}

console.log(`Seed types: ${Object.keys(stock).length}`);
console.log(`Total packets: ${countPackets(stock)}`);
=== solution
interface SeedStock {
  [seed: string]: number;
}

const stock: SeedStock = { tomato: 12, basil: 5 };
stock["sunflower"] = 8;

function countPackets(seeds: SeedStock): number {
  return Object.values(seeds).reduce((sum, amount) => sum + amount, 0);
}

console.log(`Seed types: ${Object.keys(stock).length}`);
console.log(`Total packets: ${countPackets(stock)}`);
=== tests
output | Prints the seed summary | Seed types: 3\nTotal packets: 25
code | SeedStock has a string-to-number index signature | /interface\s+SeedStock\s*\{\s*\[\s*\w+\s*:\s*string\s*\]\s*:\s*number/
typeok | New seed names can be added to stock | stock["mint"] = 3;
typeerror | Values must be numbers | stock["mint"] = "lots";
expr | countPackets adds up any stock | countPackets({ carrot: 4, pea: 6, kale: 1 }) === 11
