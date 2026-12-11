---
title: Slicing Arrays
kind: theory_practice
---
=== theory
`slice(start, end)` copies a **piece** of an array into a brand-new array. It includes `start` but stops **before** `end`, and it never changes the original:

```js
const menu = ["soup", "salad", "pasta", "cake", "tea"];

console.log(menu.slice(1, 3)); // [ 'salad', 'pasta' ]
console.log(menu.slice(2));    // [ 'pasta', 'cake', 'tea' ]
console.log(menu.slice(-2));   // [ 'cake', 'tea' ]
console.log(menu.length);      // 5 (unchanged)
```

- Leave out `end` to go all the way to the end.
- **Negative** indexes count from the back: `-1` is the last item, `-2` the second-to-last.
- `slice()` with no arguments makes a full **copy**. Changing the copy won't affect the original:

```js
const backup = menu.slice();
backup[0] = "bread";
console.log(menu[0]); // soup
```
=== task
Using `slice` on the `levels` array, create:

1. `firstThree` — the first three levels
2. `lastTwo` — the last two levels, using a **negative** index
3. `copy` — a full copy of `levels`

Then print `firstThree`, `lastTwo`, and `levels.length` (to prove the original is untouched).

Expected output:

```
[ 'Tutorial', 'Forest', 'Cave' ]
[ 'Volcano', 'Sky' ]
6
```
=== hint
`levels.slice(0, 3)`, `levels.slice(-2)` and `levels.slice()`
=== starter
const levels = ["Tutorial", "Forest", "Cave", "Castle", "Volcano", "Sky"];

// Create firstThree, lastTwo and copy with slice

// Print firstThree, lastTwo and levels.length

=== solution
const levels = ["Tutorial", "Forest", "Cave", "Castle", "Volcano", "Sky"];

const firstThree = levels.slice(0, 3);
const lastTwo = levels.slice(-2);
const copy = levels.slice();

console.log(firstThree);
console.log(lastTwo);
console.log(levels.length);
=== tests
expr | firstThree is correct | Array.isArray(firstThree) && firstThree.join(',') === 'Tutorial,Forest,Cave'
code | Uses a negative index for lastTwo | /slice\(\s*-2\s*\)/
expr | copy is a separate copy of levels | Array.isArray(copy) && copy !== levels && copy.join(',') === levels.join(',')
expr | levels is unchanged | levels.length === 6
output | Prints the slices and the length | [ 'Tutorial', 'Forest', 'Cave' ]\n[ 'Volcano', 'Sky' ]\n6
=== quiz
? What does this print?
```js
const menu = ["soup", "salad", "pasta", "cake", "tea"];
console.log(menu.slice(1, 3));
```
- `[ 'soup', 'salad', 'pasta' ]`
+ `[ 'salad', 'pasta' ]`
- `[ 'salad', 'pasta', 'cake' ]`
> `slice` includes the start index and stops **before** the end index.

? What does this print?
```js
const menu = ["soup", "salad", "pasta", "cake", "tea"];
console.log(menu.slice(-2));
```
+ `[ 'cake', 'tea' ]`
- `[ 'soup', 'salad' ]`
- `[ 'tea' ]`
> Negative indexes count from the back: `-2` starts at the second-to-last item.

? What does this print?
```js
const menu = ["soup", "salad", "pasta"];
const part = menu.slice(0, 1);
console.log(menu.length);
```
- `1`
- `2`
+ `3`
> `slice` copies a piece into a new array. The original is never changed.

? What does this print?
```js
const menu = ["soup", "salad"];
const backup = menu.slice();
backup[0] = "bread";
console.log(menu[0]);
```
- `bread`
+ `soup`
- `undefined`
> `slice()` makes a separate copy, so changing `backup` doesn't affect `menu`.

? Which gives the first two items of `arr`?
- `arr.slice(1, 2)`
+ `arr.slice(0, 2)`
- `arr.slice(2)`
> Start at index 0 and stop before index 2. (`arr.slice(2)` gives everything **from** index 2.)
