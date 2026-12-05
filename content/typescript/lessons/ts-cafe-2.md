---
title: Step 2: Kinds of Orders
kind: theory_practice
xp: 15
---
=== theory
Customers order two kinds of things. A drink has a size; a food item can be warmed up. Each kind gets its own type, with a shared `kind` field that tells them apart:

```ts
type DrinkOrder = { kind: "drink"; item: MenuItem; size: Size };
```

Joined with `|`, they form a **discriminated union**. Checking `order.kind` narrows the order, so inside `if (order.kind === "drink")` TypeScript knows `order.size` exists, and after it, that the order must be food.
=== task
1. Create `type DrinkOrder` with `kind: "drink"`, `item: MenuItem` and `size: Size`.
2. Create `type FoodOrder` with `kind: "food"`, `item: MenuItem` and `warmed: boolean`.
3. Create `type Order = DrinkOrder | FoodOrder;`
4. Write `describe(order: Order): string`: a drink returns its size, a space and the item's name (like `large Latte`), food returns `warm Croissant` if warmed, or just the name otherwise.
5. Replace the three `console.log` lines at the bottom with an `orders: Order[]` array holding a large latte, a warmed croissant and a small cocoa (in that order), then log `describe(order)` for each.

The program should print:
`large Latte`
`warm Croissant`
`small Cocoa`
=== hint
`{ kind: "food", item: croissant, warmed: true }` is a `FoodOrder`. Use a `for...of` loop to log each description.
=== starter
type Size = "small" | "medium" | "large";

type MenuItem = {
  name: string;
  price: number;
};

const latte: MenuItem = { name: "Latte", price: 4 };
const cocoa: MenuItem = { name: "Cocoa", price: 3.5 };
const croissant: MenuItem = { name: "Croissant", price: 3 };

function sizeExtra(size: Size): number {
  if (size === "small") return 0;
  if (size === "medium") return 0.5;
  return 1;
}

// Step 2: add DrinkOrder, FoodOrder, Order and describe,
// then replace these logs with an orders array and a loop
console.log(`Menu ready: ${latte.name}, ${cocoa.name}, ${croissant.name}`);
console.log(`Large Latte: $${(latte.price + sizeExtra("large")).toFixed(2)}`);
console.log(`Small Cocoa: $${(cocoa.price + sizeExtra("small")).toFixed(2)}`);
=== solution
type Size = "small" | "medium" | "large";

type MenuItem = {
  name: string;
  price: number;
};

const latte: MenuItem = { name: "Latte", price: 4 };
const cocoa: MenuItem = { name: "Cocoa", price: 3.5 };
const croissant: MenuItem = { name: "Croissant", price: 3 };

function sizeExtra(size: Size): number {
  if (size === "small") return 0;
  if (size === "medium") return 0.5;
  return 1;
}

type DrinkOrder = {
  kind: "drink";
  item: MenuItem;
  size: Size;
};

type FoodOrder = {
  kind: "food";
  item: MenuItem;
  warmed: boolean;
};

type Order = DrinkOrder | FoodOrder;

function describe(order: Order): string {
  if (order.kind === "drink") {
    return `${order.size} ${order.item.name}`;
  }
  return order.warmed ? `warm ${order.item.name}` : order.item.name;
}

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
];

for (const order of orders) {
  console.log(describe(order));
}
=== tests
output | Describes all three orders | large Latte\nwarm Croissant\nsmall Cocoa
expr | Cold food is just its name | describe({ kind: "food", item: cocoa, warmed: false }) === "Cocoa"
typeok | A food order is an Order | const ok: Order = { kind: "food", item: croissant, warmed: false };
typeerror | A drink needs a size, not warmed | const bad: Order = { kind: "drink", item: latte, warmed: true };
typeerror | Unknown kinds are rejected | const bad2: Order = { kind: "soup", item: cocoa, size: "small" };
