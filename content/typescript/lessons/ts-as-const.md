---
title: Constants with as const
kind: theory_practice
---
=== theory
Enums aren't the only way to name a set of options. Write a plain array and add `as const`:

```ts
const FLAVORS = ["mint", "mango", "berry"] as const;
type Flavor = (typeof FLAVORS)[number]; // "mint" | "mango" | "berry"
```

Without `as const`, TypeScript sees `string[]`. With it, the array becomes **readonly** and each item keeps its **literal type**. Then `(typeof FLAVORS)[number]` reads "the type of any item in FLAVORS", which builds a literal union for you. Add a flavor to the array and the type updates by itself, and you can still loop over the array at runtime.

It works on objects too:

```ts
const SPEEDS = { walk: 1, run: 3 } as const;
SPEEDS.run = 5; // ✗ cannot assign to 'run' because it is read-only
```

Many teams prefer this to enums because it's plain JavaScript plus a type.
=== task
1. Add `as const` to the `LINES` array.
2. Replace `type Line = string;` with a union derived from the array: `type Line = (typeof LINES)[number];`
3. Keep `announce(line: Line, stop: string): string` as it is.

The program should print:
`Next red line train to Harbor`
`Next blue line train to Harbor`
`Next green line train to Harbor`
=== hint
`as const` goes right after the closing `]` of the array.
=== starter
const LINES = ["red", "blue", "green"];
type Line = string;

function announce(line: Line, stop: string): string {
  return `Next ${line} line train to ${stop}`;
}

for (const line of LINES) {
  console.log(announce(line, "Harbor"));
}
=== solution
const LINES = ["red", "blue", "green"] as const;
type Line = (typeof LINES)[number];

function announce(line: Line, stop: string): string {
  return `Next ${line} line train to ${stop}`;
}

for (const line of LINES) {
  console.log(announce(line, "Harbor"));
}
=== tests
output | Announces every line | Next red line train to Harbor\nNext blue line train to Harbor\nNext green line train to Harbor
code | Uses as const | /as\s+const/
typeok | Line accepts "blue" | const l: Line = "blue";
typeerror | Line rejects unknown lines | announce("purple", "Harbor");
typeerror | LINES is readonly | LINES.push("pink");
