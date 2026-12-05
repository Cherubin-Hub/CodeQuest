---
title: Literal Types
kind: theory_practice
---
=== theory
A type can be one **exact value**. `"small"` as a type means "only the string `"small"`". On its own that's not very useful, but in a union it becomes a list of allowed choices:

```ts
type CupSize = "small" | "medium" | "large";

let order: CupSize = "medium";
order = "huge"; // ✗ Type '"huge"' is not assignable to type 'CupSize'
```

Typos are caught too: `"meduim"` is rejected immediately. Numbers work the same way: `type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;`.

One thing to watch: `const pick = "large"` gets the literal type `"large"` because a `const` never changes. But `let pick = "large"` is widened to plain `string`, since it could change later. Passing a plain `string` where a `CupSize` is expected is an error, so annotate the `let` (`let pick: CupSize = "large"`).
=== task
Create `type Difficulty` that allows only `"easy"`, `"normal"` and `"hard"`. Then change the parameter of `enemyCount` from `string` to `Difficulty`, and annotate `levels` as `Difficulty[]`.

The program should print:

`easy: 3 enemies`
`normal: 6 enemies`
`hard: 10 enemies`
=== hint
`type Difficulty = "easy" | "normal" | "hard";`
=== starter
// Create the Difficulty type here


function enemyCount(level: string): number {
  if (level === "easy") {
    return 3;
  }
  if (level === "normal") {
    return 6;
  }
  return 10;
}

const levels = ["easy", "normal", "hard"];
for (const level of levels) {
  console.log(`${level}: ${enemyCount(level)} enemies`);
}
=== solution
type Difficulty = "easy" | "normal" | "hard";

function enemyCount(level: Difficulty): number {
  if (level === "easy") {
    return 3;
  }
  if (level === "normal") {
    return 6;
  }
  return 10;
}

const levels: Difficulty[] = ["easy", "normal", "hard"];
for (const level of levels) {
  console.log(`${level}: ${enemyCount(level)} enemies`);
}
=== tests
output | Prints the enemies per level | easy: 3 enemies\nnormal: 6 enemies\nhard: 10 enemies
code | Declares the Difficulty type | /type\s+Difficulty\s*=/
typeok | "hard" is a valid Difficulty | const d: Difficulty = "hard";
typeerror | enemyCount rejects unknown levels | enemyCount("impossible");
typeerror | levels only holds valid difficulties | levels.push("nightmare");
