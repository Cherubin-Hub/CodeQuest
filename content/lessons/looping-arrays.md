---
title: Looping Through Arrays
kind: theory_practice
---
=== theory
A `for` loop and an array are a perfect team: the loop counter can be used as the **index**.

```js
const quests = ["Gather herbs", "Slay slime", "Return to town"];

for (let i = 0; i < quests.length; i++) {
  console.log(`Quest ${i}: ${quests[i]}`);
}
// Quest 0: Gather herbs
// Quest 1: Slay slime
// Quest 2: Return to town
```

Notice the pattern:

- start at `i = 0` (the first index)
- keep going while `i < quests.length` (the last index is `length - 1`)
- `quests[i]` is the current item

Using `.length` instead of a fixed number means the loop still works when items are added or removed. Since `i` is the index, `i + 1` gives you a human-friendly position (1, 2, 3...).
=== task
Use a classic `for` loop over `orders` to print a numbered list, starting at 1. Your loop must stop at `orders.length` so it works for any number of orders.

Expected output:

```
1. latte
2. mocha
3. espresso
```
=== hint
Inside `for (let i = 0; i < orders.length; i++) { ... }` print `` `${i + 1}. ${orders[i]}` ``
=== starter
const orders = ["latte", "mocha", "espresso"];

// Loop over orders and print a numbered list

=== solution
const orders = ["latte", "mocha", "espresso"];

for (let i = 0; i < orders.length; i++) {
  console.log(`${i + 1}. ${orders[i]}`);
}
=== tests
code | Uses a for loop with a counter | /for\s*\(\s*let\s+\w+\s*=\s*0/
code | Loops up to orders.length | /<\s*orders\.length/
code | Reads items by index | /orders\[\s*\w+\s*\]/
output | Prints the numbered list | 1. latte\n2. mocha\n3. espresso
=== quiz
? What does this print?
```js
const quests = ["Herbs", "Slime"];
for (let i = 0; i < quests.length; i++) {
  console.log(i, quests[i]);
}
```
+ `0 Herbs` and `1 Slime`
- `1 Herbs` and `2 Slime`
- `0 Herbs`, `1 Slime` and `2 undefined`
> `i` starts at 0, and the loop stops before `i` reaches `length` (2).

? What goes wrong with `i <= arr.length` as the loop condition?
- The first item is skipped
+ The last round reads one index past the end and gets `undefined`
- The loop never ends
> The last valid index is `length - 1`. Use `i < arr.length`.

? Why use `arr.length` in the condition instead of a fixed number like `3`?
- It runs faster
+ The loop keeps working when items are added or removed
- Fixed numbers aren't allowed in loops
> `.length` always matches the array's current size.

? Inside the loop, the index is `i`. How do you print a human-friendly position starting at 1?
- `i - 1`
+ `i + 1`
- `arr[i + 1]`
> Indexes start at 0, so adding 1 gives 1, 2, 3... (`arr[i + 1]` would be the next item instead).

? What does this print?
```js
const nums = [4, 7, 1];
for (let i = 0; i < nums.length; i++) {
  console.log(nums[i] * 2);
}
```
- `0`, `2`, `4`
+ `8`, `14`, `2`
- `4`, `7`, `1`
> `nums[i]` is the item at each index, so the items are doubled, not the indexes.
