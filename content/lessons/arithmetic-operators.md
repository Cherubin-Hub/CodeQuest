---
title: Arithmetic Operators
kind: theory_practice
---
=== theory
JavaScript can do maths just like a calculator:

| Operator | Meaning        | Example  | Result |
|----------|----------------|----------|--------|
| `+`      | addition       | `7 + 3`  | `10`   |
| `-`      | subtraction    | `7 - 3`  | `4`    |
| `*`      | multiplication | `7 * 3`  | `21`   |
| `/`      | division       | `7 / 2`  | `3.5`  |
| `**`     | exponent       | `2 ** 3` | `8`    |

Normal maths rules apply: `*` and `/` happen before `+` and `-`. Use parentheses to change the order:

```js
console.log(2 + 3 * 4);   // 14
console.log((2 + 3) * 4); // 20
```
=== task
Given `a = 12` and `b = 4`, create these variables using operators (not typed-in answers):

- `sum` → a plus b
- `difference` → a minus b
- `product` → a times b
- `quotient` → a divided by b

Then print all four in one `console.log`, separated by commas (output: `16 8 48 3`).
=== hint
`const sum = a + b;` — and so on for the others.
=== starter
const a = 12;
const b = 4;
// Your code here

=== solution
const a = 12;
const b = 4;
const sum = a + b;
const difference = a - b;
const product = a * b;
const quotient = a / b;
console.log(sum, difference, product, quotient);
=== tests
expr | sum is 16 | sum === 16
expr | difference is 8 | difference === 8
expr | product is 48 | product === 48
expr | quotient is 3 | quotient === 3
code | Uses operators on a and b | /a\s*\*\s*b/
output | Prints 16 8 48 3 | 16 8 48 3
=== quiz
? What does this print?
```js
console.log(2 + 3 * 4);
```
- `20`
+ `14`
- `24`
> `*` happens before `+`, so it's `2 + 12`.

? What does this print?
```js
console.log((2 + 3) * 4);
```
+ `20`
- `14`
- `9`
> Parentheses run first: `5 * 4` is `20`.

? What does `7 / 2` evaluate to?
- `3`
+ `3.5`
- `1`
> `/` is normal division and keeps the decimal part.

? Which operator means "to the power of"?
- `^`
- `*`
+ `**`
- `^^`
> `2 ** 3` is `2 * 2 * 2`, which is `8`. In JavaScript `^` means something else entirely.

? What does this print?
```js
const a = 10;
const b = 5;
console.log(a - b, a * b);
```
- `5, 50`
+ `5 50`
- `a - b a * b`
> Each expression is calculated, then `console.log` prints the results with a space between them.
