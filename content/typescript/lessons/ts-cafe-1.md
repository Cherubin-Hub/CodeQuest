---
title: Step 1: Sizes and the Menu
kind: theory_practice
xp: 15
---
=== theory
Welcome to the **Café Orders** project! Over five steps you'll build the order system for a tiny café: a menu, orders of different kinds, prices, and a printed receipt.

Drinks come in three sizes, and nothing else should ever sneak in. That's a perfect job for a literal union:

```ts
type Size = "small" | "medium" | "large";
```

A function that takes a `Size` can only be called with one of those three strings, so a typo like `"lrage"` is caught before the café opens. The menu items are already typed for you with a `MenuItem` type.
=== task
1. Create `type Size` as the union `"small" | "medium" | "large"`.
2. Write `sizeExtra(size: Size): number` that returns the extra cost of a size: `0` for `"small"`, `0.5` for `"medium"` and `1` for `"large"`.

The program should print:
`Menu ready: Latte, Cocoa, Croissant`
`Large Latte: $5.00`
`Small Cocoa: $3.50`
=== hint
Check `if (size === "small") return 0;`, then medium, and return `1` at the end.
=== starter
// Café Orders, step 1: sizes and the menu
// Create the Size type here

type MenuItem = {
  name: string;
  price: number;
};

const latte: MenuItem = { name: "Latte", price: 4 };
const cocoa: MenuItem = { name: "Cocoa", price: 3.5 };
const croissant: MenuItem = { name: "Croissant", price: 3 };

// Write sizeExtra here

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

console.log(`Menu ready: ${latte.name}, ${cocoa.name}, ${croissant.name}`);
console.log(`Large Latte: $${(latte.price + sizeExtra("large")).toFixed(2)}`);
console.log(`Small Cocoa: $${(cocoa.price + sizeExtra("small")).toFixed(2)}`);
=== tests
output | Prints the menu and two prices | Menu ready: Latte, Cocoa, Croissant\nLarge Latte: $5.00\nSmall Cocoa: $3.50
expr | Medium costs 0.5 extra | sizeExtra("medium") === 0.5 && sizeExtra("small") === 0 && sizeExtra("large") === 1
typeok | Size accepts "medium" | const s: Size = "medium";
typeerror | Size rejects other sizes | sizeExtra("huge");
