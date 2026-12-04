---
title: Converting to Strings & Booleans
kind: theory_practice
---
=== theory
Converting works in the other direction too!

**`String(x)`** turns any value into text: `String(42)` is `"42"`, `String(true)` is `"true"`.

**`toFixed(digits)`** formats a number with an exact number of decimals and gives back a **string**. Perfect for money:

```js
const price = 4.5;
console.log(price.toFixed(2));   // 4.50
const ratio = 2 / 3;
console.log(ratio.toFixed(1));   // 0.7  (it rounds!)
```

**`Boolean(x)`** turns a value into `true` or `false` using the truthy/falsy rules you already know:

```js
Boolean(0);        // false
Boolean("");       // false
Boolean("Nova");   // true
Boolean(17);       // true
```

Remember: `toFixed` returns text, so `typeof price.toFixed(2)` is `"string"`. If you still need to do math, do it **before** formatting.
=== task
Create three new variables:

- `goldText` → `gold` formatted with **2 decimals** using `toFixed`
- `potionsText` → `potions` converted with `String()`
- `hasName` → `playerName` converted with `Boolean()`

Then print exactly:

```
Gold: 7.50
Potions: 3 (string)
Has name: false
```

The word `string` must come from `typeof potionsText`.
=== hint
Put `${typeof potionsText}` inside the parentheses of the second line's template literal.
=== starter
const gold = 7.5;
const potions = 3;
const playerName = "";
// Your code here

=== solution
const gold = 7.5;
const potions = 3;
const playerName = "";
const goldText = gold.toFixed(2);
const potionsText = String(potions);
const hasName = Boolean(playerName);
console.log(`Gold: ${goldText}`);
console.log(`Potions: ${potionsText} (${typeof potionsText})`);
console.log(`Has name: ${hasName}`);
=== tests
expr | goldText is "7.50" | goldText === "7.50"
expr | potionsText is the string "3" | potionsText === "3"
expr | hasName is false | hasName === false
code | Uses typeof potionsText | /typeof\s+potionsText/
output | Prints the three lines | Gold: 7.50\nPotions: 3 (string)\nHas name: false
