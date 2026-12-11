---
title: for...of
kind: theory_practice
---
=== theory
When you only need the **values** of an array (not their indexes), `for...of` is the cleanest loop of all:

```js
const coins = [5, 10, 25];
let wallet = 0;

for (const coin of coins) {
  wallet += coin;
  console.log(`Picked up ${coin}`);
}

console.log(wallet); // 40
```

Read it as "for each `coin` of `coins`". On every round, `coin` holds the next item. Because each round gets a fresh variable, you can declare it with `const`.

| Loop | Gives you | Use it when |
|---|---|---|
| `for (let i = 0; ...)` | the index | you need positions |
| `forEach((item, i) => ...)` | item + index | you like functions |
| `for (const item of arr)` | the item | you just need values |
=== task
Use a `for...of` loop over `xpGains` to:

1. print `+<amount> XP` for each gain
2. add each gain to a `let` variable named `totalXp` (start it at `0`)

After the loop, print `Total: <totalXp> XP`.

Expected output:

```
+120 XP
+45 XP
+300 XP
+15 XP
Total: 480 XP
```
=== hint
Inside `for (const xp of xpGains) { ... }` print `` `+${xp} XP` `` and do `totalXp += xp;`
=== starter
const xpGains = [120, 45, 300, 15];
let totalXp = 0;

// Loop with for...of here

// Print the total

=== solution
const xpGains = [120, 45, 300, 15];
let totalXp = 0;

for (const xp of xpGains) {
  console.log(`+${xp} XP`);
  totalXp += xp;
}

console.log(`Total: ${totalXp} XP`);
=== tests
code | Uses for...of over xpGains | /for\s*\(\s*(const|let)\s+\w+\s+of\s+xpGains\s*\)/
expr | totalXp is 480 | totalXp === 480
output | Prints each gain and the total | +120 XP\n+45 XP\n+300 XP\n+15 XP\nTotal: 480 XP
=== quiz
? What does `coin` hold in `for (const coin of coins)`?
- The index of each item
+ Each item's value, one per round
- The whole array
> `for...of` gives you the values directly, no index needed.

? What does this print?
```js
const coins = [5, 10, 25];
let wallet = 0;
for (const coin of coins) {
  wallet += coin;
}
console.log(wallet);
```
- `3`
+ `40`
- `51025`
> The numbers are added together: 5 + 10 + 25.

? Why can the loop variable in `for...of` be a `const`?
+ Each round gets a fresh variable
- `const` variables can change inside loops
- It can't, you must use `let`
> The variable is never reassigned. A new one is created for each item.

? Which loop is cleanest when you only need the values, not the positions?
- `for (let i = 0; i < arr.length; i++)`
+ `for (const item of arr)`
- `while (true)`
> `for...of` hands you each item with no counter to manage.

? What does this print?
```js
const names = ["Ana", "Bo"];
for (const n of names) {
  console.log(n.length);
}
```
- `0` and `1`
- `2`
+ `3` and `2`
> `n` is each string, so `n.length` is the number of letters in each name.
