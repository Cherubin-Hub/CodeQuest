---
title: Mastery Challenge
kind: mastery
---
=== theory
Your potion shop needs an inventory that works for potions today and for scrolls, gems or anything else tomorrow. That's a job for generics: one generic type, one constrained helper, and one `keyof` lookup. Write it once, use it for every item type.
=== task
1. Create a generic type `Stack<T>` with `item: T` and `qty: number`.
2. Write `addItem<T extends { id: string }>(stacks: Stack<T>[], item: T, qty: number): void`. If a stack with the same `item.id` exists, add `qty` to it; otherwise push a new stack `{ item, qty }`.
3. Write `listField<T, K extends keyof T>(stacks: Stack<T>[], key: K): T[K][]` that returns `item[key]` for every stack, in order.

Don't use `any`. The program should print:
`heal x5, mana x1`
`[ 'red', 'blue' ]`
=== hint
`stacks.find((stack) => stack.item.id === item.id)` gives the existing stack or `undefined`.
=== starter
type Potion = { id: string; color: string; power: number };

// 1. Stack<T>

// 2. addItem

// 3. listField

const bag: Stack<Potion>[] = [];
addItem(bag, { id: "heal", color: "red", power: 20 }, 2);
addItem(bag, { id: "mana", color: "blue", power: 15 }, 1);
addItem(bag, { id: "heal", color: "red", power: 20 }, 3);

console.log(bag.map((stack) => `${stack.item.id} x${stack.qty}`).join(", "));
console.log(listField(bag, "color"));
=== solution
type Potion = { id: string; color: string; power: number };

type Stack<T> = {
  item: T;
  qty: number;
};

function addItem<T extends { id: string }>(stacks: Stack<T>[], item: T, qty: number): void {
  const existing = stacks.find((stack) => stack.item.id === item.id);
  if (existing) {
    existing.qty += qty;
  } else {
    stacks.push({ item, qty });
  }
}

function listField<T, K extends keyof T>(stacks: Stack<T>[], key: K): T[K][] {
  return stacks.map((stack) => stack.item[key]);
}

const bag: Stack<Potion>[] = [];
addItem(bag, { id: "heal", color: "red", power: 20 }, 2);
addItem(bag, { id: "mana", color: "blue", power: 15 }, 1);
addItem(bag, { id: "heal", color: "red", power: 20 }, 3);

console.log(bag.map((stack) => `${stack.item.id} x${stack.qty}`).join(", "));
console.log(listField(bag, "color"));
=== tests
output | Prints the bag and the colors | heal x5, mana x1\n[ 'red', 'blue' ]
expr | addItem merges stacks with the same id | (() => { const b = []; addItem(b, { id: "x" }, 2); addItem(b, { id: "x" }, 4); addItem(b, { id: "y" }, 1); return b.length === 2 && b[0].qty === 6 && b[1].qty === 1; })()
typeok | listField keeps the property type | const powers: number[] = listField(bag, "power");
typeerror | addItem needs items with an id | addItem([{ item: 5, qty: 1 }], 5, 1);
typeerror | listField rejects unknown keys | listField(bag, "weight");
