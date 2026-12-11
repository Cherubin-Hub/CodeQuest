---
title: switch Statement
kind: theory_practice
---
=== theory
When you compare **one value** against many exact options, a `switch` can be tidier than a long `else if` chain:

```js
const drink = "latte";
let price;

switch (drink) {
  case "espresso":
    price = 2;
    break;
  case "latte":
    price = 4;
    break;
  default:
    price = 3;
}
console.log(price); // 4
```

How it works:

- The value in `switch (...)` is compared with each `case` using strict equality (`===`).
- When a case matches, its code runs until a `break`.
- **Forget `break`** and the code "falls through" into the next case too, a classic bug!
- `default` runs when no case matches, like a final `else`.
=== task
Given `difficulty`, use a `switch` to set `enemyCount`:

- `"easy"` → `3`
- `"normal"` → `5`
- `"hard"` → `8`
- anything else → `0` (use `default`)

Then print `Enemies: ` followed by the count. With the starter value the output is `Enemies: 8`.
=== hint
Every `case` needs a `break;` at the end, otherwise it falls through to the next one.
=== starter
const difficulty = "hard";
let enemyCount;
// Your code here

=== solution
const difficulty = "hard";
let enemyCount;
switch (difficulty) {
  case "easy":
    enemyCount = 3;
    break;
  case "normal":
    enemyCount = 5;
    break;
  case "hard":
    enemyCount = 8;
    break;
  default:
    enemyCount = 0;
}
console.log(`Enemies: ${enemyCount}`);
=== tests
code | Uses switch | /switch\s*\(/
code | Uses break | /break\s*;/
code | Has a default case | /default\s*:/
expr | enemyCount is 8 | enemyCount === 8
output | Prints Enemies: 8 | Enemies: 8
=== quiz
? What does this print?
```js
const drink = "latte";
let price;
switch (drink) {
  case "espresso":
    price = 2;
    break;
  case "latte":
    price = 4;
    break;
  default:
    price = 3;
}
console.log(price);
```
- `2`
+ `4`
- `3`
> The `"latte"` case matches, sets `price` to `4`, and `break` stops the `switch`.

? When does the `default` block run?
- Always
+ When no `case` matches
- When the first `case` matches
> `default` works like a final `else`.

? What does this print? (Notice the missing `break`.)
```js
const size = "S";
switch (size) {
  case "S":
    console.log("Small");
  case "M":
    console.log("Medium");
    break;
  default:
    console.log("Other");
}
```
- `Small`
+ `Small` and then `Medium`
- `Small`, `Medium` and `Other`
> Without `break`, the code falls through into the next case until it reaches a `break`.

? How does `switch` compare the value with each `case`?
- With `==` (loose equality)
+ With `===` (strict equality)
- With `>=`
> `switch` uses strict equality, so the types must match too.

? What does this print?
```js
const level = "2";
switch (level) {
  case 2:
    console.log("Number two");
    break;
  default:
    console.log("No match");
}
```
- `Number two`
+ `No match`
- An error
> `"2"` is a string and `2` is a number. Strict equality says they aren't equal.
