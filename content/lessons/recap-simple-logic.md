---
title: Recap: Simple Logic
kind: mastery
---
=== theory
You've unlocked the logic toolkit: `&&`, `||` and `!` to combine conditions, the six falsy values (`false`, `0`, `""`, `null`, `undefined`, `NaN`), `||` and `??` for fallbacks, and type coercion, where `+` glues strings but `-` converts to numbers. When in doubt, convert explicitly with `Number()`. Let's combine it all to decide whether a player may join a raid.
=== task
Build a raid check from the player data in the starter code:

1. `playerName` → `rawName` with a fallback of `"Anonymous"` (an empty string should be replaced).
2. `level` → convert `rawLevel` to a number with `Number()`.
3. `potions` → `rawPotions` with a fallback of `3`, but keep a real `0` (use `??`).
4. `canJoin` → `true` when `level` is at least `10` **and** the player is **not** `isBanned`.
5. `needsSupplies` → `true` when `potions` is `0` **or** `gold` is less than `100`.

Print exactly:
```
Anonymous (level 12)
Can join raid: true
Needs supplies: true
```
=== hint
`const potions = rawPotions ?? 3;` keeps the `0`. For `canJoin`, combine `level >= 10` with `!isBanned`.
=== starter
const rawName = "";
const rawLevel = "12";
const rawPotions = 0;
const isBanned = false;
const gold = 250;
// Your code here

=== solution
const rawName = "";
const rawLevel = "12";
const rawPotions = 0;
const isBanned = false;
const gold = 250;
const playerName = rawName || "Anonymous";
const level = Number(rawLevel);
const potions = rawPotions ?? 3;
const canJoin = level >= 10 && !isBanned;
const needsSupplies = potions === 0 || gold < 100;
console.log(`${playerName} (level ${level})`);
console.log(`Can join raid: ${canJoin}`);
console.log(`Needs supplies: ${needsSupplies}`);
=== tests
code | Uses ?? for potions | /\?\?/
expr | playerName and level are correct | playerName === 'Anonymous' && level === 12
expr | potions keeps 0 | potions === 0
expr | canJoin and needsSupplies are true | canJoin === true && needsSupplies === true
output | Prints the raid report | Anonymous (level 12)\nCan join raid: true\nNeeds supplies: true
