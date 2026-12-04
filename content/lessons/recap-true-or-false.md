---
title: Recap: True or False?
kind: mastery
---
=== theory
Time to play detective! You know how to inspect a value with `typeof`, turn anything into `true`/`false` with `Boolean()`, and convert text to numbers with `Number()`. Remember the falsy crew: `0`, `""`, `null`, `undefined`, `NaN` and `false`. Everything else is truthy, even the strings `"0"` and `"false"`!
=== task
For each of the five given values, print a line in the format `name: type, boolean`, where `type` comes from `typeof` and `boolean` comes from `Boolean()`.

Then convert `coinsText` with `Number()` into a variable `coins` and print the same kind of line for it, followed by `coins + 5`.

Expected output:

```
lives: number, false
emptyName: string, false
zeroText: string, true
falseText: string, true
noItem: object, false
coins: number, true
30
```
=== hint
Inside a template literal write `lives: ${typeof lives}, ${Boolean(lives)}`, then repeat the pattern for each value.
=== starter
const lives = 0;
const emptyName = "";
const zeroText = "0";
const falseText = "false";
const noItem = null;
const coinsText = "25";
// Your code here

=== solution
const lives = 0;
const emptyName = "";
const zeroText = "0";
const falseText = "false";
const noItem = null;
const coinsText = "25";
console.log(`lives: ${typeof lives}, ${Boolean(lives)}`);
console.log(`emptyName: ${typeof emptyName}, ${Boolean(emptyName)}`);
console.log(`zeroText: ${typeof zeroText}, ${Boolean(zeroText)}`);
console.log(`falseText: ${typeof falseText}, ${Boolean(falseText)}`);
console.log(`noItem: ${typeof noItem}, ${Boolean(noItem)}`);
const coins = Number(coinsText);
console.log(`coins: ${typeof coins}, ${Boolean(coins)}`);
console.log(coins + 5);
=== tests
expr | coins is the number 25 | coins === 25
code | Uses typeof | /typeof/
code | Uses Boolean() | /Boolean\s*\(/
output | Prints all types and booleans | lives: number, false\nemptyName: string, false\nzeroText: string, true\nfalseText: string, true\nnoItem: object, false\ncoins: number, true\n30
