---
title: Step 5: Tickets and Receipts
kind: theory_practice
xp: 15
---
=== theory
Last step! Orders are grouped into a **ticket** that moves through the kitchen: received, then brewing, then ready. Another literal union keeps the status honest:

```ts
type Status = "received" | "brewing" | "ready";
```

Now `ticket.status = "lost"` is a type error, and any `if (ticket.status === "brewing")` check is compared against real options only. A `void` function prints the receipt, and your café is open for business.
=== task
1. Create `type Status = "received" | "brewing" | "ready";`
2. Create `type Ticket` with `id: number`, `orders: Order[]` and `status: Status`.
3. Write `advance(ticket: Ticket): void`: `"received"` becomes `"brewing"`, `"brewing"` becomes `"ready"`, and `"ready"` stays `"ready"`.
4. Write `printReceipt(ticket: Ticket): void` that prints `` `Ticket #${id} (${status})` ``, then one line per order as `` `- ${describe(order)}: $${price}` `` (price with `.toFixed(2)`), then the `Total: $...` line.
5. Replace the code at the bottom (after `orders`) with: `const ticket: Ticket = { id: 42, orders: orders, status: "received" };`, then `advance(ticket);` and `printReceipt(ticket);`.

The program should print:
`Ticket #42 (brewing)`
`- large Latte: $5.00`
`- warm Croissant: $3.50`
`- small Cocoa: $3.50`
`- medium Cocoa + Croissant: $6.00`
`Total: $18.00`
=== hint
Move the existing loop and total into `printReceipt`, using `ticket.orders` instead of `orders`.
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

// Step 5: add Status, Ticket, advance and printReceipt here

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
  { kind: "combo", drink: cocoa, size: "medium", food: croissant },
];

// Step 5: replace this with a ticket, advance it and print the receipt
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

type Status = "received" | "brewing" | "ready";

type Ticket = {
  id: number;
  orders: Order[];
  status: Status;
};

function advance(ticket: Ticket): void {
  if (ticket.status === "received") {
    ticket.status = "brewing";
  } else if (ticket.status === "brewing") {
    ticket.status = "ready";
  }
}

function printReceipt(ticket: Ticket): void {
  console.log(`Ticket #${ticket.id} (${ticket.status})`);
  for (const order of ticket.orders) {
    console.log(`- ${describe(order)}: $${orderPrice(order).toFixed(2)}`);
  }
  const total = ticket.orders.reduce((sum, order) => sum + orderPrice(order), 0);
  console.log(`Total: $${total.toFixed(2)}`);
}

const orders: Order[] = [
  { kind: "drink", item: latte, size: "large" },
  { kind: "food", item: croissant, warmed: true },
  { kind: "drink", item: cocoa, size: "small" },
  { kind: "combo", drink: cocoa, size: "medium", food: croissant },
];

const ticket: Ticket = { id: 42, orders: orders, status: "received" };
advance(ticket);
printReceipt(ticket);
=== tests
output | Prints the full receipt | Ticket #42 (brewing)\n- large Latte: $5.00\n- warm Croissant: $3.50\n- small Cocoa: $3.50\n- medium Cocoa + Croissant: $6.00\nTotal: $18.00
expr | advance moves brewing to ready, and ready stays ready | (() => { const a = { id: 1, orders: [], status: "brewing" }; advance(a); const b = { id: 2, orders: [], status: "ready" }; advance(b); return a.status === "ready" && b.status === "ready"; })()
typeok | A ticket can be ready | const t: Ticket = { id: 1, orders: [], status: "ready" };
typeerror | Status rejects unknown values | ticket.status = "eaten";
