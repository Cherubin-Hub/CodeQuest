---
title: Narrowing with typeof
kind: theory_practice
---
=== theory
A union value could be any of its members, so TypeScript only allows shared operations. To do more, **check which one you have**. Inside an `if` that tests `typeof`, TypeScript **narrows** the type:

```ts
function trackLength(length: number | string): string {
  if (typeof length === "number") {
    return `${Math.round(length / 60)} min`; // here length is a number
  }
  return length.trim(); // here it can only be a string
}
```

This is called **narrowing**. After the `if` returns, TypeScript knows the number case is gone, so the rest of the function treats `length` as a `string`.

`typeof` checks you can use: `"string"`, `"number"`, `"boolean"`, `"bigint"`, `"symbol"`, `"undefined"`, `"function"` and `"object"`. A typo like `typeof length === "nubmer"` is itself an error, because TypeScript knows the possible answers.
=== task
`priceTag` receives either a number of coins or a text price like `"free"`, but it currently has a type error. Use a `typeof` check so that:

- a `number` returns the price with two decimals and ` coins`, e.g. `12.50 coins` (use `toFixed(2)`)
- a `string` returns the text in upper case, e.g. `FREE`

The program should print:

`Sword: 12.50 coins`
`Shield: 40.00 coins`
`Map: FREE`
=== hint
Wrap the number return in `if (typeof price === "number") { ... }`, then `return price.toUpperCase();` after it.
=== starter
function priceTag(price: number | string): string {
  // Check the type before using toFixed
  return `${price.toFixed(2)} coins`;
}

console.log(`Sword: ${priceTag(12.5)}`);
console.log(`Shield: ${priceTag(40)}`);
console.log(`Map: ${priceTag("free")}`);
=== solution
function priceTag(price: number | string): string {
  if (typeof price === "number") {
    return `${price.toFixed(2)} coins`;
  }
  return price.toUpperCase();
}

console.log(`Sword: ${priceTag(12.5)}`);
console.log(`Shield: ${priceTag(40)}`);
console.log(`Map: ${priceTag("free")}`);
=== tests
output | Prints the three price tags | Sword: 12.50 coins\nShield: 40.00 coins\nMap: FREE
code | Uses a typeof check on price | /typeof\s+price\s*===?\s*["'](number|string)["']/
expr | Numbers get two decimals | priceTag(3) === "3.00 coins"
expr | Text is upper-cased | priceTag("sold out") === "SOLD OUT"
typeerror | priceTag still rejects booleans | priceTag(false);
