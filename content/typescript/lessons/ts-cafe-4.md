---
title: Step 4: Combos and Exhaustive Checks
kind: theory_practice
xp: 15
---
=== theory
The café launches a **combo**: a drink plus a food item, with $1 off. Adding a new kind to `Order` is easy, but every function that handles orders must learn about it too. A `never` check makes TypeScript remind you:

```ts
default: {
  const unhandled: never = order;
  return unhandled;
}
```

If any kind reaches the `default`, `order` isn't `never` and the assignment fails, pointing straight at the switch that's missing a case. Add the check first, then the new kind, and let the errors guide you.
=== task
1. Add a `default` branch with the `never` check to the switch in `orderPrice`.
2. Create `type ComboOrder` with `kind: "combo"`, `drink: MenuItem`, `size: Size` and `food: MenuItem`, and add it to `Order`.
3. Fix the errors: in `orderPrice`, a combo costs `drink.price + sizeExtra(size) + food.price - 1`. In `describe`, a combo returns its size, the drink's name, ` + ` and the food's name, like `medium Cocoa + Croissant`.
4. Add a fourth order: a combo with a medium cocoa and a croissant.

The program should print:
`large Latte: $5.00`
`warm Croissant: $3.50`
`small Cocoa: $3.50`
`medium Cocoa + Croissant: $6.00`
`Total: $18.00`
=== hint
In `describe`, check `if (order.kind === "combo")` before the drink check, and return `` `${order.size} ${order.drink.name} + ${order.food.name}` ``.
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

// Step 4: add ComboOrder and include it in Order
type Order = DrinkOrder | FoodOrder;

function describe(order: Order): string {
  if (order.kind === "drink") {
    return `${order.size} ${order.item.name}`;
  }
  return order.warmed ? `warm ${order.item.name}` : order.item.name;
}

function orderPrice(order: Order): number {
  switch (order.kind) {
    case "drink":
      return order.item.price + sizeExtra(order.size);
    case "food":
      return order.warmed ? order.item.price + 0.5 : order.item.price;
    // Step 4: add the combo case and a never check
  }
}

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
];

for (const order of orders) {
  console.log(`${describe(order)}: $${orderPrice(order).toFixed(2)}`);
}
const total = orders.reduce((sum, order) => sum + orderPrice(order), 0);
console.log(`Total: $${total.toFixed(2)}`);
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

type ComboOrder = {
  kind: "combo";
  drink: MenuItem;
  size: Size;
  food: MenuItem;
};

type Order = DrinkOrder | FoodOrder | ComboOrder;

function describe(order: Order): string {
  if (order.kind === "combo") {
    return `${order.size} ${order.drink.name} + ${order.food.name}`;
  }
  if (order.kind === "drink") {
    return `${order.size} ${order.item.name}`;
  }
  return order.warmed ? `warm ${order.item.name}` : order.item.name;
}

function orderPrice(order: Order): number {
  switch (order.kind) {
    case "drink":
      return order.item.price + sizeExtra(order.size);
    case "food":
      return order.warmed ? order.item.price + 0.5 : order.item.price;
    case "combo":
      return order.drink.price + sizeExtra(order.size) + order.food.price - 1;
    default: {
      const unhandled: never = order;
      return unhandled;
    }
  }
}

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
  { kind: "combo", drink: cocoa, size: "medium", food: croissant },
];

for (const order of orders) {
  console.log(`${describe(order)}: $${orderPrice(order).toFixed(2)}`);
}
const total = orders.reduce((sum, order) => sum + orderPrice(order), 0);
console.log(`Total: $${total.toFixed(2)}`);
=== tests
output | Prints all four orders and the total | large Latte: $5.00\nwarm Croissant: $3.50\nsmall Cocoa: $3.50\nmedium Cocoa + Croissant: $6.00\nTotal: $18.00
code | Adds a never check | /:\s*never\s*=/
expr | Prices a large latte combo | orderPrice({ kind: "combo", drink: latte, size: "large", food: croissant }) === 7
typeok | A combo is an Order | const c: Order = { kind: "combo", drink: latte, size: "large", food: croissant };
typeerror | A combo needs its food | const bad: Order = { kind: "combo", drink: latte, size: "large" };
