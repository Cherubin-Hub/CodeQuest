---
title: Changing Arrays
kind: theory_practice
---
=== theory
You can **replace** an item by assigning to its index, just like a variable:

```js
const party = ["Knight", "Mage", "Thief"];
party[2] = "Archer";
console.log(party); // [ 'Knight', 'Mage', 'Archer' ]
```

Wait — `party` is a `const`! How can it change? `const` only means the variable can't point to a **different** array. The items **inside** the array are still free to change:

```js
party[0] = "Paladin";   // ✅ fine: changing an item
party = ["Bard"];       // ❌ TypeError: Assignment to constant variable.
```

Combine this with the last-index trick to update the final item: `party[party.length - 1] = "Ranger";`
=== task
You're given a `const` array called `snacks`.

1. Replace the second item with `"brownie"`.
2. Replace the **last** item with `"pear"` using `snacks.length - 1`.
3. Print `snacks`.

Don't reassign `snacks` itself — only change its items.

Expected output:

```
[ 'chips', 'brownie', 'pear' ]
```
=== hint
The second item has index `1`: `snacks[1] = "brownie";`
=== starter
const snacks = ["chips", "cookie", "apple"];

// Change the second item

// Change the last item using snacks.length - 1

console.log(snacks);
=== solution
const snacks = ["chips", "cookie", "apple"];

snacks[1] = "brownie";
snacks[snacks.length - 1] = "pear";

console.log(snacks);
=== tests
expr | Second item is brownie | snacks[1] === 'brownie'
expr | Last item is pear | snacks.length === 3 && snacks[2] === 'pear'
code | Uses snacks.length - 1 | /snacks\[\s*snacks\.length\s*-\s*1\s*\]/
nocode | Doesn't reassign the whole array | /^\s*snacks\s*=[^=]/m
output | Prints the updated array | [ 'chips', 'brownie', 'pear' ]
