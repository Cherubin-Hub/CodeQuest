---
title: splice
kind: theory_practice
---
=== theory
`splice` is the Swiss Army knife of arrays. Unlike `slice`, it **changes the original array**. It can remove, insert, or replace items anywhere:

```js
arr.splice(start, deleteCount, item1, item2, ...)
```

```js
const deck = ["ace", "king", "joker", "queen"];

const removed = deck.splice(2, 1);   // remove 1 item at index 2
console.log(removed);                // [ 'joker' ]
console.log(deck);                   // [ 'ace', 'king', 'queen' ]

deck.splice(1, 0, "jack");           // insert at index 1, remove nothing
console.log(deck);                   // [ 'ace', 'jack', 'king', 'queen' ]

deck.splice(3, 1, "ten");            // replace the item at index 3
console.log(deck);                   // [ 'ace', 'jack', 'king', 'ten' ]
```

`splice` always **returns an array** of the removed items (empty if nothing was removed).

Tip: `slice` = take a copy, `splice` = perform surgery.
=== task
Update the `shop` array using **only** `splice`, in this order:

1. Remove `"bomb"` and store the returned array in `sold`.
2. Insert `"torch"` at index `1` without removing anything.
3. Replace `"map"` with `"compass"`.

Then print `sold` and `shop`.

Expected output:

```
[ 'bomb' ]
[ 'potion', 'torch', 'ether', 'compass', 'rope' ]
```
=== hint
Step 1: `shop.splice(2, 1)`. After step 2, `"map"` sits at index `3`, so step 3 is `shop.splice(3, 1, "compass")`.
=== starter
const shop = ["potion", "ether", "bomb", "map", "rope"];

// 1. Remove "bomb" and store the result in sold

// 2. Insert "torch" at index 1

// 3. Replace "map" with "compass"

// Print sold and shop

=== solution
const shop = ["potion", "ether", "bomb", "map", "rope"];

const sold = shop.splice(2, 1);
shop.splice(1, 0, "torch");
shop.splice(3, 1, "compass");

console.log(sold);
console.log(shop);
=== tests
code | Uses splice | /\.splice\(/
nocode | Doesn't assign by index | /shop\s*\[[^\]]*\]\s*=[^=]/
expr | sold holds the removed bomb | Array.isArray(sold) && sold.length === 1 && sold[0] === 'bomb'
expr | shop is updated correctly | shop.join(',') === 'potion,torch,ether,compass,rope'
output | Prints sold and shop | [ 'bomb' ]\n[ 'potion', 'torch', 'ether', 'compass', 'rope' ]
=== quiz
? What's the big difference between `slice` and `splice`?
- `splice` makes a copy; `slice` changes the original
+ `splice` changes the original array; `slice` doesn't
- There is no difference
> `slice` = take a copy, `splice` = perform surgery on the original.

? What does this print?
```js
const deck = ["ace", "king", "joker", "queen"];
const removed = deck.splice(2, 1);
console.log(removed, deck);
```
+ `[ 'joker' ] [ 'ace', 'king', 'queen' ]`
- `joker [ 'ace', 'king', 'queen' ]`
- `[ 'joker' ] [ 'ace', 'king', 'joker', 'queen' ]`
> `splice` removes 1 item at index 2 from the original and returns the removed items **as an array**.

? What does this print?
```js
const deck = ["ace", "king"];
deck.splice(1, 0, "jack");
console.log(deck);
```
- `[ 'ace', 'jack' ]`
+ `[ 'ace', 'jack', 'king' ]`
- `[ 'jack', 'ace', 'king' ]`
> A `deleteCount` of `0` removes nothing and just inserts at index 1.

? What does this print?
```js
const deck = ["ace", "jack", "king"];
deck.splice(2, 1, "ten");
console.log(deck);
```
- `[ 'ace', 'jack', 'king', 'ten' ]`
- `[ 'ace', 'ten', 'king' ]`
+ `[ 'ace', 'jack', 'ten' ]`
> Removing 1 item at index 2 and inserting `"ten"` there replaces `"king"`.

? What does `splice` return when it removes nothing?
- `undefined`
- `-1`
+ An empty array `[]`
> `splice` always returns an array of the removed items, even if that's none.
