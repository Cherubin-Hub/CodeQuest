---
title: Tuples
kind: theory_practice
---
=== theory
Sometimes an array has a fixed shape: "a label, then a number", always two items. That's a **tuple**:

```ts
let seat: [string, number] = ["Window", 14];
seat = [14, "Window"];      // ✗ wrong order
seat = ["Aisle", 3, 9];     // ✗ too many items
```

Each position has its own type, so TypeScript knows `seat[0]` is a `string` and `seat[1]` is a `number`. Destructuring keeps those types too: `const [side, row] = seat;`.

Without the annotation, `["Window", 14]` would be inferred as `(string | number)[]`: an array of any length where every item could be either. That's why tuples need an explicit type.
=== task
Annotate `departure` as a tuple `[string, number]`: the train line, then the minutes until it leaves. The program should print `Harbor Line leaves in 7 min`.
=== hint
`let departure: [string, number] = [...]`.
=== starter
// Make departure a [string, number] tuple
let departure = ["Harbor Line", 7];

const [line, minutes] = departure;
console.log(`${line} leaves in ${minutes} min`);
=== solution
let departure: [string, number] = ["Harbor Line", 7];

const [line, minutes] = departure;
console.log(`${line} leaves in ${minutes} min`);
=== tests
output | Prints the departure | Harbor Line leaves in 7 min
typeok | A new line and minutes fit | departure = ["Express", 3];
typeerror | The order is fixed | departure = [7, "Harbor Line"];
typeerror | The length is fixed | departure = ["Express", 3, 9];
