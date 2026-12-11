---
title: forEach
kind: theory_practice
---
=== theory
Arrays have a built-in method called `forEach` that runs a function **once for every item**. No counter to manage, no `.length` to check:

```js
const pets = ["Mochi", "Rex", "Bean"];

pets.forEach((pet) => {
  console.log(`${pet} wants a treat!`);
});
```

The arrow function receives the current item. It can also take a **second** parameter: the item's index.

```js
pets.forEach((pet, index) => {
  console.log(`${index}: ${pet}`);
});
// 0: Mochi
// 1: Rex
// 2: Bean
```

You can still update outside variables from inside the function, which makes `forEach` handy for totals and counts too.
=== task
Use `forEach` with an arrow function (taking `hero` and `index`) to:

1. print `Slot <index>: <hero>` for every hero
2. add each hero's name length (`hero.length`) to a `let` variable named `totalLetters` (start it at `0`)

After the loop, print `Total letters: <totalLetters>`. Don't use a `for` loop here.

Expected output:

```
Slot 0: Zara
Slot 1: Milo
Slot 2: Pip
Total letters: 11
```
=== hint
`heroes.forEach((hero, index) => { ... });` and inside: `totalLetters += hero.length;`
=== starter
const heroes = ["Zara", "Milo", "Pip"];
let totalLetters = 0;

// Use heroes.forEach here

// Print the total

=== solution
const heroes = ["Zara", "Milo", "Pip"];
let totalLetters = 0;

heroes.forEach((hero, index) => {
  console.log(`Slot ${index}: ${hero}`);
  totalLetters += hero.length;
});

console.log(`Total letters: ${totalLetters}`);
=== tests
code | Uses forEach | /\.forEach\(/
code | Uses an arrow function with an index parameter | /\(\s*\w+\s*,\s*\w+\s*\)\s*=>/
nocode | Doesn't use a for loop | /\bfor\s*\(/
expr | totalLetters is 11 | totalLetters === 11
output | Prints every slot and the total | Slot 0: Zara\nSlot 1: Milo\nSlot 2: Pip\nTotal letters: 11
=== quiz
? What does `forEach` do?
- Returns a new sorted array
+ Runs a function once for every item
- Adds an item to the end
> It calls your function for each item, in order.

? What does this print?
```js
const pets = ["Mochi", "Rex"];
pets.forEach((pet, index) => {
  console.log(`${index}: ${pet}`);
});
```
- `1: Mochi` and `2: Rex`
+ `0: Mochi` and `1: Rex`
- `Mochi: 0` and `Rex: 1`
> The first parameter is the item and the second is its index, which starts at 0.

? What does this print?
```js
const words = ["hi", "hey"];
let count = 0;
words.forEach((w) => {
  count += w.length;
});
console.log(count);
```
- `2`
+ `5`
- `0`
> The function can update an outside variable: 2 letters + 3 letters.

? In `items.forEach((a, b) => ...)`, what does `b` hold?
+ The current item's index
- The current item
- The whole array's length
> The names don't matter, the order does: item first, index second.

? What does this print?
```js
const nums = [3, 6];
nums.forEach((n) => {
  console.log(n * 10);
});
```
- `30`
+ `30` and `60`
- `[ 30, 60 ]`
> The function runs once per item, so `console.log` is called twice.
