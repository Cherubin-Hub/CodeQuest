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
=== quiz
? What does this print?
```js
const party = ["Knight", "Mage", "Thief"];
party[2] = "Archer";
console.log(party);
```
- `[ 'Knight', 'Archer', 'Thief' ]`
+ `[ 'Knight', 'Mage', 'Archer' ]`
- `[ 'Knight', 'Mage', 'Thief', 'Archer' ]`
> Assigning to index 2 replaces the third item.

? `party` was declared with `const`. Which line throws an error?
- `party[0] = "Paladin";`
+ `party = ["Bard"];`
- `party[party.length - 1] = "Ranger";`
> `const` stops the variable from pointing to a different array, but its items can still change.

? Which line replaces the **last** item of `party`, however long it is?
- `party[party.length] = "Ranger";`
+ `party[party.length - 1] = "Ranger";`
- `party[last] = "Ranger";`
> The last index is `length - 1`. Using `party.length` would add a new item instead.

? What does this print?
```js
const scores = [5, 8, 2];
scores[0] = scores[0] + 10;
console.log(scores);
```
+ `[ 15, 8, 2 ]`
- `[ 5, 8, 2 ]`
- `[ 510, 8, 2 ]`
> `scores[0]` is the number 5, so `5 + 10` is stored back at index 0.
