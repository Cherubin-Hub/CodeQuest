---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to stock the shelves! This plant shop uses every basic type you've learned: primitives, arrays and a tuple. Someone set it up with `any` everywhere. Replace each one with a real type and finish the price list.
=== task
1. Replace every `any` with the right type: `shopName` is a `string`, `isOpen` a `boolean`, `plants` a `string[]`, `prices` a `number[]`, and `bestSeller` a `[string, number]` tuple.
2. Print one line per plant using the price at the same index, then the best seller line.

The program should print exactly:
```
Leafy Corner is open
Fern costs 12
Cactus costs 8
Monstera costs 15
Best seller: Monstera (15)
```
=== hint
`plants.forEach((plant, i) => ...)` gives you the index to read `prices[i]`. Destructure the tuple with `const [name, price] = bestSeller;`.
=== starter
const shopName: any = "Leafy Corner";
let isOpen: any = true;
const plants: any = ["Fern", "Cactus", "Monstera"];
const prices: any = [12, 8, 15];
const bestSeller: any = ["Monstera", 15];

console.log(`${shopName} is ${isOpen ? "open" : "closed"}`);
// Print "<plant> costs <price>" for each plant

// Print the best seller line
=== solution
const shopName: string = "Leafy Corner";
let isOpen: boolean = true;
const plants: string[] = ["Fern", "Cactus", "Monstera"];
const prices: number[] = [12, 8, 15];
const bestSeller: [string, number] = ["Monstera", 15];

console.log(`${shopName} is ${isOpen ? "open" : "closed"}`);
plants.forEach((plant, i) => {
  console.log(`${plant} costs ${prices[i]}`);
});

const [bestName, bestPrice] = bestSeller;
console.log(`Best seller: ${bestName} (${bestPrice})`);
=== tests
output | Prints the shop list | Leafy Corner is open\nFern costs 12\nCactus costs 8\nMonstera costs 15\nBest seller: Monstera (15)
nocode | No any left | /:\s*any\b/
code | bestSeller is a [string, number] tuple | /bestSeller\s*:\s*\[\s*string\s*,\s*number\s*\]/
typeerror | prices only holds numbers | prices.push("9");
typeerror | The tuple's price slot is a number | bestSeller[1] = "15";
