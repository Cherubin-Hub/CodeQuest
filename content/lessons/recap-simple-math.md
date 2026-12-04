---
title: Recap: Simple Math
kind: mastery
---
=== theory
You can now crunch numbers like a pro: `+ - * / **` for arithmetic, `%` for remainders, `Math.floor` to drop decimals, shortcuts like `+=` and `++`, and comparisons such as `>=` and `===` that give you a boolean. Remember to prefer `===` over `==` so types never sneak past you. Time to put it all together in one loot calculation!
=== task
A party of heroes finds a pile of gold plus a bonus chest.

1. Add the bonus: increase `gold` by `bonus` using `+=`.
2. Create `share` → each hero's equal share, rounded **down** with `Math.floor`.
3. Create `leftover` → the coins that can't be split evenly, using `%`.
4. Create `canBuyPotion` → `true` if `share` is at least `potionPrice`.
5. Create `isExact` → whether `leftover` is strictly equal (`===`) to `0`.

Print exactly:
```
Each hero gets 69 coins
Leftover: 1
Can buy potion: true
Exact split: false
```
=== hint
`gold += bonus;` makes it 277. Then `Math.floor(gold / heroes)` and `gold % heroes`.
=== starter
const heroes = 4;
let gold = 250;
const bonus = 27;
const potionPrice = 65;
// Your code here

=== solution
const heroes = 4;
let gold = 250;
const bonus = 27;
const potionPrice = 65;
gold += bonus;
const share = Math.floor(gold / heroes);
const leftover = gold % heroes;
const canBuyPotion = share >= potionPrice;
const isExact = leftover === 0;
console.log(`Each hero gets ${share} coins`);
console.log(`Leftover: ${leftover}`);
console.log(`Can buy potion: ${canBuyPotion}`);
console.log(`Exact split: ${isExact}`);
=== tests
code | Uses += | /gold\s*\+=/
code | Uses Math.floor and % | /Math\.floor[\s\S]*%|%[\s\S]*Math\.floor/
expr | gold is 277 | gold === 277
expr | share and leftover are correct | share === 69 && leftover === 1
expr | Booleans are correct | canBuyPotion === true && isExact === false
output | Prints the loot report | Each hero gets 69 coins\nLeftover: 1\nCan buy potion: true\nExact split: false
