---
title: Custom Type Guards
kind: theory_practice
---
=== theory
Checks like `"sails" in boat` are great, but repeating them everywhere gets messy. You can wrap a check in a function, but a function that returns plain `boolean` tells TypeScript nothing about the type. The fix is a **type predicate** as the return type:

```ts
type Card = { title: string; mana: number };
type Token = { title: string; power: number };

function isCard(piece: Card | Token): piece is Card {
  return "mana" in piece;
}
```

`piece is Card` means "when this returns `true`, `piece` is a `Card`". Now the function narrows just like a built-in check:

```ts
if (isCard(piece)) {
  console.log(piece.mana); // piece is a Card here
}
const cards: Card[] = deck.filter(isCard); // filter narrows too!
```

Such a function is called a **type guard**. Be honest in its body: TypeScript trusts your predicate, so a wrong check leads to wrong types.
=== task
`isPotion` returns `boolean`, so `backpack.filter(isPotion)` is still an `Item[]` and the `potions` line has a type error. Change the return type of `isPotion` to the type predicate `item is Potion`.

Then add this line at the end, so the program prints the total healing:

```ts
console.log(`Total healing: ${potions.reduce((sum, p) => sum + p.heals, 0)}`);
```

The program should print:

`Potions: Red Potion, Blue Potion`
`Total healing: 65`
=== hint
`function isPotion(item: Item): item is Potion { ... }`
=== starter
type Potion = { name: string; heals: number };
type Weapon = { name: string; damage: number };
type Item = Potion | Weapon;

function isPotion(item: Item): boolean {
  return "heals" in item;
}

const backpack: Item[] = [
  { name: "Red Potion", heals: 25 },
  { name: "Iron Sword", damage: 12 },
  { name: "Blue Potion", heals: 40 },
  { name: "Longbow", damage: 8 },
];

const potions: Potion[] = backpack.filter(isPotion);
console.log(`Potions: ${potions.map((p) => p.name).join(", ")}`);
// Print the total healing here
=== solution
type Potion = { name: string; heals: number };
type Weapon = { name: string; damage: number };
type Item = Potion | Weapon;

function isPotion(item: Item): item is Potion {
  return "heals" in item;
}

const backpack: Item[] = [
  { name: "Red Potion", heals: 25 },
  { name: "Iron Sword", damage: 12 },
  { name: "Blue Potion", heals: 40 },
  { name: "Longbow", damage: 8 },
];

const potions: Potion[] = backpack.filter(isPotion);
console.log(`Potions: ${potions.map((p) => p.name).join(", ")}`);
console.log(`Total healing: ${potions.reduce((sum, p) => sum + p.heals, 0)}`);
=== tests
output | Prints the potions and total healing | Potions: Red Potion, Blue Potion\nTotal healing: 65
code | isPotion returns a type predicate | /\)\s*:\s*item\s+is\s+Potion\b/
expr | isPotion tells potions from weapons | isPotion({ name: "x", heals: 5 }) === true && isPotion({ name: "y", damage: 3 }) === false
typeok | isPotion narrows inside an if | const it: Item = backpack[1]; if (isPotion(it)) { const h: number = it.heals; }
typeerror | isPotion only accepts items | isPotion("elixir");
