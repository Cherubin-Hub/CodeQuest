---
title: Accessing Elements
kind: theory_practice
---
=== theory
Every item in an array has a numbered position called an **index**. Counting starts at **0**, not 1:

```js
const quests = ["Find the key", "Open the gate", "Beat the boss"];

console.log(quests[0]);                 // Find the key
console.log(quests[2]);                 // Beat the boss
console.log(quests[quests.length - 1]); // Beat the boss
console.log(quests[5]);                 // undefined
```

| Index | 0 | 1 | 2 |
|---|---|---|---|
| Item | Find the key | Open the gate | Beat the boss |

Because the first index is `0`, the **last** index is always `length - 1`. Writing `arr[arr.length - 1]` grabs the last item no matter how long the array grows.

Asking for an index that doesn't exist doesn't crash: you just get `undefined`.
=== task
You're given a `levels` array. Print, each on its own line:

1. the first level
2. the third level
3. the last level — first store it in a `const` named `lastLevel` using `levels[levels.length - 1]`, then print it
4. `levels[10]` (which doesn't exist)

Expected output:

```
Forest
Castle
Volcano
undefined
```
=== hint
The third item is at index `2`. `const lastLevel = levels[levels.length - 1];`
=== starter
const levels = ["Forest", "Cave", "Castle", "Volcano"];

// Print the first and third levels

// Store the last level in lastLevel and print it

// Print levels[10]

=== solution
const levels = ["Forest", "Cave", "Castle", "Volcano"];

console.log(levels[0]);
console.log(levels[2]);

const lastLevel = levels[levels.length - 1];
console.log(lastLevel);

console.log(levels[10]);
=== tests
code | Uses length - 1 for the last item | /levels\[\s*levels\.length\s*-\s*1\s*\]/
expr | lastLevel is Volcano | lastLevel === 'Volcano'
output | Prints the four values | Forest\nCastle\nVolcano\nundefined
=== quiz
? What is the index of the **first** item in an array?
+ `0`
- `1`
- `-1`
> Array indexes start counting at 0.

? What does this print?
```js
const quests = ["Key", "Gate", "Boss"];
console.log(quests[1]);
```
- `Key`
+ `Gate`
- `Boss`
> Index 1 is the second item, because counting starts at 0.

? Which expression always gives the **last** item of `arr`?
- `arr[arr.length]`
+ `arr[arr.length - 1]`
- `arr[-1]`
> The last index is `length - 1`. `arr[arr.length]` is one past the end, and `arr[-1]` is `undefined` too.

? What does this print?
```js
const colors = ["red", "green"];
console.log(colors[5]);
```
- An error
- `green`
+ `undefined`
> Asking for an index that doesn't exist doesn't crash. You just get `undefined`.

? What does this print?
```js
const nums = [10, 20, 30, 40];
console.log(nums[nums.length - 1], nums.length);
```
- `30 4`
+ `40 4`
- `40 3`
> `length` is 4, so the last index is 3, which holds `40`.
