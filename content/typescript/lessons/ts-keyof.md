---
title: keyof and Property Lookups
kind: theory_practice
---
=== theory
`keyof` turns an object type into a union of its property names:

```ts
type Track = { title: string; artist: string; plays: number };
type TrackField = keyof Track; // "title" | "artist" | "plays"
```

Combine it with generics to write a function that reads any property safely:

```ts
function readField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const song: Track = { title: "Glow", artist: "Lumen", plays: 88 };
const plays = readField(song, "plays");  // number
readField(song, "likes");                // ✗ "likes" is not a key of Track
```

`K extends keyof T` means "K must be one of T's keys". The return type `T[K]` is an **indexed access type**: the type of property `K` in `T`. Ask for `"plays"` and you get a `number`; ask for `"title"` and you get a `string`.
=== task
Rewrite `pluck` so it's fully typed: `pluck<T, K extends keyof T>(items: T[], key: K): T[K][]`. It returns the value of `key` from every item.

The program should print:
`Ada, Bo, Cy`
`[ 980, 1200, 750 ]`
=== hint
Add a second type parameter `K extends keyof T`, type `key` as `K`, and return `T[K][]`.
=== starter
type ArcadeScore = { player: string; score: number; stage: number };

const scores: ArcadeScore[] = [
  { player: "Ada", score: 980, stage: 4 },
  { player: "Bo", score: 1200, stage: 5 },
  { player: "Cy", score: 750, stage: 3 },
];

function pluck<T>(items: T[], key: string): any[] {
  return items.map((item) => item[key]);
}

console.log(pluck(scores, "player").join(", "));
console.log(pluck(scores, "score"));
=== solution
type ArcadeScore = { player: string; score: number; stage: number };

const scores: ArcadeScore[] = [
  { player: "Ada", score: 980, stage: 4 },
  { player: "Bo", score: 1200, stage: 5 },
  { player: "Cy", score: 750, stage: 3 },
];

function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

console.log(pluck(scores, "player").join(", "));
console.log(pluck(scores, "score"));
=== tests
output | Prints the players and scores | Ada, Bo, Cy\n[ 980, 1200, 750 ]
code | Uses keyof in a constraint | /extends\s+keyof\s+\w+/
typeok | Plucking scores gives number[] | const s: number[] = pluck(scores, "score");
typeerror | Plucking players doesn't give number[] | const p: number[] = pluck(scores, "player");
typeerror | Unknown keys are rejected | pluck(scores, "lives");
