---
title: The unknown Type
kind: theory_practice
---
=== theory
Sometimes you truly don't know what a value is, like data from `JSON.parse` or a save file. You've seen `any`, which switches type checking off. **`unknown`** is its safe twin: anything can go **into** an `unknown`, but you can't **use** it until you narrow it.

```ts
const save: unknown = JSON.parse('{"level": 4}');

save.level;              // ✗ 'save' is of type 'unknown'
const anySave: any = save;
anySave.levle.toFixed(); // no error, but it crashes when it runs
```

With `unknown`, TypeScript forces you to check first, using the tools you already know:

```ts
if (typeof save === "number") {
  console.log(save.toFixed(1)); // fine, save is a number here
}
```

`typeof`, `Array.isArray`, `in` and your own type guards all work. Rule of thumb: if you don't know a value's type, use `unknown`, not `any`.
=== task
A portal spits out mystery boxes with contents of `unknown` type. Write `openBox(contents: unknown): string` that narrows the value and returns:

- a string: `A note that says "<contents>"`
- a number: `<contents> gold coins`
- an array: `A bag with <length> items`
- anything else: `Something strange`

Don't use `any`. The program should print:

`A note that says "beware the goose"`
`250 gold coins`
`A bag with 3 items`
`Something strange`
=== hint
Check `typeof contents === "string"`, then `typeof contents === "number"`, then `Array.isArray(contents)`, and return `"Something strange"` at the end.
=== starter
function openBox(contents: unknown): string {
  // Narrow contents before using it
  return contents.toUpperCase();
}

const portal: unknown[] = ["beware the goose", 250, ["map", "rope", "lantern"], true];

for (const box of portal) {
  console.log(openBox(box));
}
=== solution
function openBox(contents: unknown): string {
  if (typeof contents === "string") {
    return `A note that says "${contents}"`;
  }
  if (typeof contents === "number") {
    return `${contents} gold coins`;
  }
  if (Array.isArray(contents)) {
    return `A bag with ${contents.length} items`;
  }
  return "Something strange";
}

const portal: unknown[] = ["beware the goose", 250, ["map", "rope", "lantern"], true];

for (const box of portal) {
  console.log(openBox(box));
}
=== tests
output | Opens all four boxes | A note that says "beware the goose"\n250 gold coins\nA bag with 3 items\nSomething strange
code | contents stays unknown | /contents\s*:\s*unknown/
nocode | Doesn't use any | /:\s*any\b/
expr | Strings and numbers are handled | openBox("hi") === 'A note that says "hi"' && openBox(7) === "7 gold coins"
expr | Arrays and other values are handled | openBox([1, 2]) === "A bag with 2 items" && openBox(null) === "Something strange"
