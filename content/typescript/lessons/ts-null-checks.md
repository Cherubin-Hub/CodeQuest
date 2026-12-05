---
title: Handling null and undefined
kind: theory_practice
---
=== theory
Under `strict`, `null` and `undefined` are their own types. A value that might be missing is written as a union, like `string | null`, and TypeScript makes you deal with the missing case:

```ts
function nameLength(champion: string | null): number {
  return champion.length;   // ✗ 'champion' is possibly 'null'
}

function safeLength(champion: string | null): number {
  if (champion !== null) {
    return champion.length; // fine, narrowed to string
  }
  return 0;
}
```

Two operators make this shorter:

- **Optional chaining** `?.` stops and gives `undefined` if the left side is `null` or `undefined`: `ticket.seat?.row`.
- **Nullish coalescing** `??` gives a fallback when the left side is `null` or `undefined`: `nickname ?? "Guest"`.

```ts
const row = ticket.seat?.row ?? "standing";
```

Prefer `??` over `||` for fallbacks: `||` also replaces `0` and `""`, which are often real values.
=== task
Finish the plant tracker. A plant's `lastWatered` is a day name or `null`, and `tag` is optional.

- `waterNote(plant: Plant): string` returns `<name> was watered on <lastWatered>`, or `<name> has never been watered` when `lastWatered` is `null` (check with `!== null` or `=== null`).
- `tagColor(plant: Plant): string` returns the tag's color, or `"no tag"` when there's no tag. Use `?.` and `??`.

The program should print:

`Fern was watered on Monday`
`Tag: green`
`Cactus has never been watered`
`Tag: no tag`
=== hint
`return plant.tag?.color ?? "no tag";`
=== starter
type Plant = {
  name: string;
  lastWatered: string | null;
  tag?: { color: string };
};

function waterNote(plant: Plant): string {
  // Handle the null case
  return `${plant.name} was watered on ${plant.lastWatered}`;
}

function tagColor(plant: Plant): string {
  return plant.tag.color;
}

const fern: Plant = { name: "Fern", lastWatered: "Monday", tag: { color: "green" } };
const cactus: Plant = { name: "Cactus", lastWatered: null };

console.log(waterNote(fern));
console.log(`Tag: ${tagColor(fern)}`);
console.log(waterNote(cactus));
console.log(`Tag: ${tagColor(cactus)}`);
=== solution
type Plant = {
  name: string;
  lastWatered: string | null;
  tag?: { color: string };
};

function waterNote(plant: Plant): string {
  if (plant.lastWatered !== null) {
    return `${plant.name} was watered on ${plant.lastWatered}`;
  }
  return `${plant.name} has never been watered`;
}

function tagColor(plant: Plant): string {
  return plant.tag?.color ?? "no tag";
}

const fern: Plant = { name: "Fern", lastWatered: "Monday", tag: { color: "green" } };
const cactus: Plant = { name: "Cactus", lastWatered: null };

console.log(waterNote(fern));
console.log(`Tag: ${tagColor(fern)}`);
console.log(waterNote(cactus));
console.log(`Tag: ${tagColor(cactus)}`);
=== tests
output | Prints notes and tags for both plants | Fern was watered on Monday\nTag: green\nCactus has never been watered\nTag: no tag
expr | waterNote handles null | waterNote({ name: "Ivy", lastWatered: null }) === "Ivy has never been watered"
expr | tagColor falls back to "no tag" | tagColor({ name: "Ivy", lastWatered: "Friday" }) === "no tag"
code | Uses optional chaining | /\?\./
code | Uses nullish coalescing | /\?\?/
