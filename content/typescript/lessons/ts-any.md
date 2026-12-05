---
title: The any Escape Hatch
kind: theory_practice
---
=== theory
`any` switches type-checking **off** for a value. Anything can go in, and you can do anything with it:

```ts
let prize: any = "100";
prize = true;   // no complaint
prize.fly();    // no complaint... until it crashes at runtime
```

That sounds convenient, but it throws away the whole reason you're using TypeScript. Bugs slip through silently: `"100" + 5` quietly becomes `"1005"` instead of `105`.

Treat `any` as a last resort. If you know what a value is, say so (`number`, `string[]`, ...). For values whose type you truly don't know yet, TypeScript has a safer type called `unknown`, which you'll meet later in the course.
=== task
This gold counter prints `Total gold: 5025` instead of `Total gold: 75` because `any` hid a bug. Replace both `any` annotations with `number` and fix the value of `reward` so the program prints `Total gold: 75`.
=== hint
Change `: any` to `: number`, then read the new error: `"50"` is a string.
=== starter
let reward: any = "50";

function addBonus(gold: any) {
  return gold + 25;
}

console.log(`Total gold: ${addBonus(reward)}`);
=== solution
let reward: number = 50;

function addBonus(gold: number) {
  return gold + 25;
}

console.log(`Total gold: ${addBonus(reward)}`);
=== tests
output | Prints the correct total | Total gold: 75
nocode | No any left | /:\s*any\b/
code | reward is a number | /reward\s*:\s*number/
typeerror | addBonus rejects text | addBonus("50");
