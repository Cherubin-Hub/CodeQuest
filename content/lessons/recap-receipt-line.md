---
title: Recap: Receipt Line
kind: mastery
---
=== theory
Quick recap of this chapter: template literals can hold any expression in `${}`. `Number()`, `parseInt()` and `parseFloat()` turn text into numbers, and `Number.isNaN()` spots failed conversions. `toFixed(2)` formats a number with two decimals (as a string), and `typeof` tells you what type a value has. Let's combine them into a café receipt!
=== task
The café order arrived as **text**. Build a receipt line:

1. Create `qty` by converting `qtyText` with `Number()`.
2. Create `price` by converting `priceText` with `parseFloat()`.
3. Create `lineTotal` = `qty * price`.
4. Print the receipt line, with both money values formatted using `toFixed(2)`:
   `3 x Mega Coffee @ $4.50 = $13.50`
5. Print `Total type: ` followed by `typeof lineTotal`.
6. If `lineTotal` is greater than `10`, print `Free cookie unlocked!`, otherwise print `Add more for a free cookie`.

Expected output:

```
3 x Mega Coffee @ $4.50 = $13.50
Total type: number
Free cookie unlocked!
```
=== hint
A `$` right before `${...}` prints a literal dollar sign: `$${price.toFixed(2)}` shows `$4.50`.
=== starter
const item = "Mega Coffee";
const qtyText = "3";
const priceText = "4.5";
// Your code here

=== solution
const item = "Mega Coffee";
const qtyText = "3";
const priceText = "4.5";
const qty = Number(qtyText);
const price = parseFloat(priceText);
const lineTotal = qty * price;
console.log(`${qty} x ${item} @ $${price.toFixed(2)} = $${lineTotal.toFixed(2)}`);
console.log(`Total type: ${typeof lineTotal}`);
if (lineTotal > 10) {
  console.log("Free cookie unlocked!");
} else {
  console.log("Add more for a free cookie");
}
=== tests
expr | qty is the number 3 | qty === 3
expr | price is the number 4.5 | price === 4.5
expr | lineTotal is 13.5 | lineTotal === 13.5
code | Uses toFixed(2) | /toFixed\(\s*2\s*\)/
code | Uses if/else | /if\s*\([\s\S]*else/
output | Prints the full receipt | 3 x Mega Coffee @ $4.50 = $13.50\nTotal type: number\nFree cookie unlocked!
