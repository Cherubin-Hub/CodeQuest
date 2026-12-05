---
title: Step 3: Pricing with a Switch
kind: theory_practice
xp: 15
---
=== theory
Time to charge for things! Each kind of order is priced differently, so a `switch` on `order.kind` fits well:

```ts
switch (order.kind) {
  case "drink":
    // order is a DrinkOrder here, so order.size works
  case "food":
    // order is a FoodOrder here, so order.warmed works
}
```

Because the switch covers every kind in the union, TypeScript knows the function always returns, even without a `default`.
=== task
1. Write `orderPrice(order: Order): number` using `switch (order.kind)`:
   - a drink costs `item.price + sizeExtra(size)`
   - food costs `item.price`, plus `0.5` if it's warmed
2. Replace the loop at the bottom so each order prints as `` `${describe(order)}: $${price}` `` with the price formatted by `.toFixed(2)`, then print the total of all orders the same way after `Total: `.

The program should print:
`large Latte: $5.00`
`warm Croissant: $3.50`
`small Cocoa: $3.50`
`Total: $12.00`
=== hint
Add up the total with `orders.reduce((sum, order) => sum + orderPrice(order), 0)`.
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

type Order = DrinkOrder | FoodOrder;

function describe(order: Order): string {
  if (order.kind === "drink") {
    return `${order.size} ${order.item.name}`;
  }
  return order.warmed ? `warm ${order.item.name}` : order.item.name;
}

// Step 3: write orderPrice here

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
];

// Step 3: print each order with its price, then the total
for (const order of orders) {
  console.log(describe(order));
}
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

function orderPrice(order: Order): number {
  switch (order.kind) {
    case "drink":
      return order.item.price + sizeExtra(order.size);
    case "food":
      return order.warmed ? order.item.price + 0.5 : order.item.price;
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
=== tests
output | Prints prices and the total | large Latte: $5.00\nwarm Croissant: $3.50\nsmall Cocoa: $3.50\nTotal: $12.00
code | Switches on order.kind | /switch\s*\(\s*order\.kind\s*\)/
expr | Prices drinks and food correctly | orderPrice({ kind: "drink", item: latte, size: "medium" }) === 4.5 && orderPrice({ kind: "food", item: croissant, warmed: false }) === 3
typeok | orderPrice returns a number | const p: number = orderPrice(orders[0]);
typeerror | orderPrice only accepts orders | orderPrice("latte");
