---
title: Logical Operators
kind: theory_practice
---
=== theory
Combine conditions with **logical operators**:

| Operator | Name | True when…                  |
|----------|------|-----------------------------|
| `&&`     | AND  | **both** sides are true     |
| `\|\|`   | OR   | **at least one** side is true |
| `!`      | NOT  | flips true ↔ false          |

```js
const hasTicket = true;
const isVip = false;

console.log(hasTicket && isVip); // false
console.log(hasTicket || isVip); // true
console.log(!isVip);             // true
```
=== task
Given the variables in the starter code, create:

- `canEnter` → true when the player `hasKey` **and** `level` is at least `5`
- `getsBonus` → true when it `isWeekend` **or** `streak` is greater than `7`
- `isBeginner` → the opposite of `hasKey`, using `!`

Print all three on one line (output: `true true false`).
=== hint
`const canEnter = hasKey && level >= 5;`
=== starter
const hasKey = true;
const level = 6;
const isWeekend = false;
const streak = 9;
// Your code here

=== solution
const hasKey = true;
const level = 6;
const isWeekend = false;
const streak = 9;
const canEnter = hasKey && level >= 5;
const getsBonus = isWeekend || streak > 7;
const isBeginner = !hasKey;
console.log(canEnter, getsBonus, isBeginner);
=== tests
code | Uses AND (&&) | /&&/
code | Uses OR (two pipes) | /\|\|/
code | Uses NOT (!) | /!\s*hasKey/
expr | canEnter is true | canEnter === true
expr | getsBonus is true | getsBonus === true
expr | isBeginner is false | isBeginner === false
output | Prints true true false | true true false
