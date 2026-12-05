---
title: Final: Adventurer's Bag
kind: mastery
xp: 40
gems: 10
---
=== theory
Every adventurer needs a well-organised bag. In this challenge you'll type an inventory from scratch: an interface with a literal union and a read-only id, an update function that only accepts safe changes, and a per-rarity tally. No new ideas, just everything working together.
=== task
Write the types and functions so the program at the bottom works:

- `type Rarity = "common" | "rare" | "legendary";`
- `interface Item` with `readonly id: number`, `name: string`, `rarity: Rarity` and `qty: number`.
- `function updateItem(items: Item[], id: number, changes: Partial<Omit<Item, "id">>): boolean`: if an item with that id exists, copy the changes onto it and return `true`; otherwise return `false`.
- `function countByRarity(items: Item[]): Record<Rarity, number>`: adds up the `qty` of the items for each rarity (every rarity starts at `0`).

Don't change the program at the bottom. It should print:
`common: 5, rare: 0, legendary: 2`
`Potion, Moon Crystal, Phoenix Feather`
=== hint
Use `items.find(...)` and `Object.assign(item, changes)` in `updateItem`. In `countByRarity`, start with `{ common: 0, rare: 0, legendary: 0 }` and add `item.qty` to `counts[item.rarity]`.
=== starter
// Write Rarity, Item, updateItem and countByRarity here

const bag: Item[] = [
  { id: 1, name: "Potion", rarity: "common", qty: 3 },
  { id: 2, name: "Moon Shard", rarity: "rare", qty: 1 },
  { id: 3, name: "Phoenix Feather", rarity: "legendary", qty: 1 },
];

updateItem(bag, 1, { qty: 5 });
updateItem(bag, 2, { name: "Moon Crystal", rarity: "legendary" });

const counts = countByRarity(bag);
console.log(`common: ${counts.common}, rare: ${counts.rare}, legendary: ${counts.legendary}`);
console.log(bag.map((item) => item.name).join(", "));
=== solution
type Rarity = "common" | "rare" | "legendary";

interface Item {
  readonly id: number;
  name: string;
  rarity: Rarity;
  qty: number;
}

function updateItem(items: Item[], id: number, changes: Partial<Omit<Item, "id">>): boolean {
  const item = items.find((i) => i.id === id);
  if (item === undefined) {
    return false;
  }
  Object.assign(item, changes);
  return true;
}

function countByRarity(items: Item[]): Record<Rarity, number> {
  const counts: Record<Rarity, number> = { common: 0, rare: 0, legendary: 0 };
  for (const item of items) {
    counts[item.rarity] += item.qty;
  }
  return counts;
}

const bag: Item[] = [
  { id: 1, name: "Potion", rarity: "common", qty: 3 },
  { id: 2, name: "Moon Shard", rarity: "rare", qty: 1 },
  { id: 3, name: "Phoenix Feather", rarity: "legendary", qty: 1 },
];

updateItem(bag, 1, { qty: 5 });
updateItem(bag, 2, { name: "Moon Crystal", rarity: "legendary" });

const counts = countByRarity(bag);
console.log(`common: ${counts.common}, rare: ${counts.rare}, legendary: ${counts.legendary}`);
console.log(bag.map((item) => item.name).join(", "));
=== tests
output | Prints the tally and the item names | common: 5, rare: 0, legendary: 2\nPotion, Moon Crystal, Phoenix Feather
typeerror | Item ids can't be changed by updateItem | updateItem(bag, 1, { id: 7 });
typeerror | Only real rarities are allowed | updateItem(bag, 1, { rarity: "epic" });
typeerror | id is read-only | bag[0].id = 5;
expr | Missing items return false and empty bags count zero | updateItem(bag, 99, { qty: 1 }) === false && countByRarity([]).rare === 0
