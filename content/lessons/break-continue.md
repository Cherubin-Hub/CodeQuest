---
title: break and continue
kind: theory_practice
---
=== theory
Two keywords give you extra control inside loops:

- `continue` **skips** the rest of the current round and jumps to the next one
- `break` **stops** the loop completely

```js
for (let i = 1; i <= 10; i++) {
  if (i === 3) continue; // skip 3
  if (i === 6) break;    // stop at 6
  console.log(i);
}
// 1 2 4 5 (each on its own line)
```
=== task
Loop from `1` to `20`:

- **skip** every number divisible by `3` using `continue`
- **stop** the loop when you reach a number greater than `10` using `break`
- print every other number

Expected output: `1 2 4 5 7 8 10`, each on its own line.
=== hint
Put the `break` check first: `if (i > 10) break;` then `if (i % 3 === 0) continue;`
=== starter
for (let i = 1; i <= 20; i++) {
  // Your code here
}
=== solution
for (let i = 1; i <= 20; i++) {
  if (i > 10) break;
  if (i % 3 === 0) continue;
  console.log(i);
}
=== tests
code | Uses continue | /continue/
code | Uses break | /break/
output | Prints the right numbers | 1\n2\n4\n5\n7\n8\n10
=== quiz
? What does `continue` do inside a loop?
+ Skips the rest of the current round and moves to the next one
- Stops the loop completely
- Restarts the loop from the beginning
> `continue` only skips one round. The loop keeps going afterwards.

? What does `break` do inside a loop?
- Skips just the current round
+ Stops the loop completely
- Pauses the loop for a moment
> After `break`, the loop ends and the code after it runs.

? What does this print?
```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) continue;
  console.log(i);
}
```
- `1`, `2`
+ `1`, `2`, `4`, `5`
- `1`, `2`, `3`, `4`, `5`
> When `i` is 3, `continue` skips the `console.log`, but the loop carries on with 4 and 5.

? What does this print?
```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) break;
  console.log(i);
}
```
+ `1`, `2`
- `1`, `2`, `3`
- `1`, `2`, `4`, `5`
> When `i` is 3, `break` ends the loop before anything else is printed.

? Which condition is true when `n` is divisible by 4?
- `n / 4 === 0`
+ `n % 4 === 0`
- `n % 4 === 4`
> A number is divisible by 4 when dividing by 4 leaves no remainder.
