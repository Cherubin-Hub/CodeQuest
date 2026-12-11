---
title: Step 3: Split the Bill
kind: theory_practice
xp: 15
---
=== theory
Time for the main event: **who pays what?** Each friend's share is simply the total divided by the number of friends. But `440 / 3` is `146.66666666666666`, and nobody pays a fraction of a cent! `toFixed(2)` rounds it to money format:

```js
const pot = 100;
const share = pot / 3;
console.log(share.toFixed(2)); // 33.33
```

There's also a special case: if only **one** person goes, "splitting" sounds silly. An `if/else` lets us print a different message for a solo trip:

```js
if (players === 1) {
  console.log("Solo run!");
} else {
  console.log("Party mode!");
}
```
=== task
Below the existing code:

1. Create `share` = `total / friends`.
2. Create `shareText` = `share` formatted with `toFixed(2)`.
3. Use `if/else`:
   - if `friends === 1`, print `Solo trip! You pay $` followed by `total.toFixed(2)`
   - otherwise print `Each friend pays $` followed by `shareText`

The full output should be:

```
Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.
Subtotal: $400
Total with 10% fee: $440
Each friend pays $146.67
```
=== hint
`const shareText = share.toFixed(2);` then check `if (friends === 1) { ... } else { ... }`.
=== starter
const tripName = "Pixel Beach Weekend";
const friends = 3;
console.log(`Welcome to ${tripName}! Splitting costs for ${friends} friends.`);
const fuel = 55;
const food = 85;
const lodging = 260;
const feePercent = 10;
const subtotal = fuel + food + lodging;
const fee = subtotal * feePercent / 100;
const total = subtotal + fee;
console.log(`Subtotal: $${subtotal}`);
console.log(`Total with ${feePercent}% fee: $${total}`);
// Step 3: work out each person's share

=== solution
const tripName = "Pixel Beach Weekend";
const friends = 3;
console.log(`Welcome to ${tripName}! Splitting costs for ${friends} friends.`);
const fuel = 55;
const food = 85;
const lodging = 260;
const feePercent = 10;
const subtotal = fuel + food + lodging;
const fee = subtotal * feePercent / 100;
const total = subtotal + fee;
console.log(`Subtotal: $${subtotal}`);
console.log(`Total with ${feePercent}% fee: $${total}`);
const share = total / friends;
const shareText = share.toFixed(2);
if (friends === 1) {
  console.log(`Solo trip! You pay $${total.toFixed(2)}`);
} else {
  console.log(`Each friend pays $${shareText}`);
}
=== tests
expr | share is total divided by friends | share === total / friends
expr | shareText is "146.67" | shareText === "146.67"
code | Checks for a solo trip | /if\s*\(\s*friends\s*===\s*1\s*\)/
code | Has an else branch | /else/
output | Prints each friend's share | Welcome to Pixel Beach Weekend! Splitting costs for 3 friends.\nSubtotal: $400\nTotal with 10% fee: $440\nEach friend pays $146.67
=== quiz
? What does this print?
```js
const share = 100 / 3;
console.log(share.toFixed(2));
```
- `33.333333333333336`
+ `33.33`
- `33`
> `toFixed(2)` rounds the number to 2 decimals, perfect for money.

? What does `(146.666).toFixed(2)` give?
- `"146.66"`
+ `"146.67"`
- `146.67`
> `toFixed` rounds (`.666` becomes `.67`) and returns a string.

? What does this print?
```js
const players = 1;
if (players === 1) {
  console.log("Solo run!");
} else {
  console.log("Party mode!");
}
```
+ `Solo run!`
- `Party mode!`
- Both lines
> `players === 1` is true, so only the `if` block runs.

? How do you get each friend's share of `total`?
- `total * friends`
+ `total / friends`
- `friends / total`
> Split the total evenly by dividing it by the number of friends.
