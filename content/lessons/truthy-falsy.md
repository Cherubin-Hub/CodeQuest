---
title: Truthy and Falsy
kind: theory_practice
---
=== theory
When JavaScript needs a boolean but gets some other value, it decides whether that value counts as **truthy** (acts like `true`) or **falsy** (acts like `false`).

There are only a handful of **falsy** values. Memorise this list:

| Falsy value | What it is |
|-------------|------------|
| `false` | the boolean itself |
| `0` | the number zero |
| `""` | an empty string |
| `null` | intentionally empty |
| `undefined` | not set yet |
| `NaN` | "not a number" |

**Everything else is truthy**, including `"0"`, `"false"`, `" "` (a space) and negative numbers.

A double NOT `!!` turns any value into its true/false meaning:

```js
console.log(!!"Kai");    // true  (non-empty string)
console.log(!!0);        // false
console.log(!!"0");      // true  (it's a non-empty string!)
console.log(!!null);     // false
```
=== task
Use `!!` to find out how JavaScript sees each inventory value. Create:

- `hasCoins` → `!!coins`
- `hasName` → `!!nickname`
- `hasPotion` → `!!potion`
- `hasMotto` → `!!motto`

Print all four on one line. Expected output: `false true false true`
=== hint
`const hasCoins = !!coins;`. Remember: `0` and `null` are falsy, but `"0"` is a non-empty string.
=== starter
const coins = 0;
const nickname = "Pixel";
const potion = null;
const motto = "0";
// Your code here

=== solution
const coins = 0;
const nickname = "Pixel";
const potion = null;
const motto = "0";
const hasCoins = !!coins;
const hasName = !!nickname;
const hasPotion = !!potion;
const hasMotto = !!motto;
console.log(hasCoins, hasName, hasPotion, hasMotto);
=== tests
code | Uses double NOT (!!) | /!!/
expr | hasCoins is false | hasCoins === false
expr | hasName and hasMotto are true | hasName === true && hasMotto === true
expr | hasPotion is false | hasPotion === false
output | Prints false true false true | false true false true
