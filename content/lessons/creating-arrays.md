---
title: Creating Arrays
kind: theory_practice
---
=== theory
So far each variable held **one** value. An **array** holds a whole list of values in order, written between square brackets and separated by commas:

```js
const loot = ["gold coin", "ruby", "old map"];
const mixed = ["Kai", 7, true, null]; // any types can share an array
const emptyChest = [];                // no items yet

console.log(loot);              // [ 'gold coin', 'ruby', 'old map' ]
console.log(loot.length);       // 3
console.log(emptyChest.length); // 0
```

The `.length` property tells you how many items an array holds. An empty array `[]` has a length of `0`.

Arrays are perfect for anything that comes as a list: inventory items, high scores, quest names, songs in a playlist...
=== task
1. Create a `const` named `inventory` holding the three strings `"sword"`, `"shield"` and `"potion"` (in that order).
2. Create a `const` named `emptyBag` that is an empty array.
3. Print `inventory`, then `inventory.length`, then `emptyBag.length`, each on its own line.

Expected output:

```
[ 'sword', 'shield', 'potion' ]
3
0
```
=== hint
`const inventory = ["sword", "shield", "potion"];` and `const emptyBag = [];`
=== starter
// Create inventory and emptyBag here

// Print inventory, its length, and the length of emptyBag

=== solution
const inventory = ["sword", "shield", "potion"];
const emptyBag = [];

console.log(inventory);
console.log(inventory.length);
console.log(emptyBag.length);
=== tests
expr | inventory has the three items | Array.isArray(inventory) && inventory.join(',') === 'sword,shield,potion'
expr | emptyBag is an empty array | Array.isArray(emptyBag) && emptyBag.length === 0
code | Uses .length | /\.length/
output | Prints the array and both lengths | [ 'sword', 'shield', 'potion' ]\n3\n0
