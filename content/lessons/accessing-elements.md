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
