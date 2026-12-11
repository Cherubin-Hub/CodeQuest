---
title: Type Coercion
kind: theory_practice
---
=== theory
When an operator gets two different types, JavaScript quietly converts one of them. This is called **type coercion**, and it can be sneaky:

```js
console.log("5" + 1);   // 51  (+ with a string glues text together)
console.log("5" - 1);   // 4   (- only works on numbers, so "5" becomes 5)
console.log("3" * "4"); // 12
console.log(true + 1);  // 2   (true becomes 1, false becomes 0)
```

The rule to remember: **`+` prefers strings**. If either side is a string, it joins them. The other math operators (`- * / %`) always convert to numbers.

To avoid surprises, convert **explicitly** with `Number()` before doing math:

```js
const typed = "5";
console.log(Number(typed) + 1); // 6
```

Explicit conversion makes your intent clear to anyone reading the code, including future you.
=== task
A shop form gave you numbers as strings.

1. Create `glued` → `itemPrice + shipping` (watch it glue!).
2. Create `total` → the real sum, converting both with `Number()`.
3. Create `discounted` → `itemPrice - 5` (implicit conversion does the work).
4. Create `vipBonus` → `isVip + 1`.

Print all four on one line. Expected output: `204 24 15 2`
=== hint
`const total = Number(itemPrice) + Number(shipping);`
=== starter
const itemPrice = "20";
const shipping = "4";
const isVip = true;
// Your code here

=== solution
const itemPrice = "20";
const shipping = "4";
const isVip = true;
const glued = itemPrice + shipping;
const total = Number(itemPrice) + Number(shipping);
const discounted = itemPrice - 5;
const vipBonus = isVip + 1;
console.log(glued, total, discounted, vipBonus);
=== tests
code | Uses Number() | /Number\(/
expr | glued is the string "204" | glued === '204'
expr | total is the number 24 | total === 24
expr | discounted is 15 and vipBonus is 2 | discounted === 15 && vipBonus === 2
output | Prints 204 24 15 2 | 204 24 15 2
=== quiz
? What does this print?
```js
console.log("5" + 1);
```
- `6`
+ `51`
- An error
> `+` prefers strings: if either side is a string, it joins them.

? What does this print?
```js
console.log("5" - 1);
```
+ `4`
- `51`
- `"5-1"`
> `-` only works on numbers, so `"5"` is converted to `5` first.

? What does `true + 1` evaluate to?
- `"true1"`
- `1`
+ `2`
> In math, `true` becomes `1` and `false` becomes `0`.

? What does this print?
```js
console.log("3" * "4");
```
- `34`
+ `12`
- `NaN`
> `*` converts both strings to numbers, then multiplies.

? `typed` holds `"5"`. Which line reliably prints `6`?
- `console.log(typed + 1);`
+ `console.log(Number(typed) + 1);`
- `console.log("typed" + 1);`
> Converting explicitly with `Number()` makes `+` do real addition.
