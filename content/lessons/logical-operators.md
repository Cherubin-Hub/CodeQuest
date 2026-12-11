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
=== quiz
? When is `a && b` true?
- When at least one side is true
+ Only when both sides are true
- When both sides are false
> `&&` (AND) needs both sides to be true.

? When is `a || b` true?
+ When at least one side is true
- Only when both sides are true
- Never
> `||` (OR) is true if either side is true.

? What does this print?
```js
const hasTicket = true;
const isVip = false;
console.log(hasTicket && isVip, hasTicket || isVip);
```
- `true true`
+ `false true`
- `false false`
> `&&` needs both, and `isVip` is false. `||` only needs one, and `hasTicket` is true.

? What does `!true` evaluate to?
- `true`
+ `false`
- `"!true"`
> `!` (NOT) flips a boolean.

? Which expression is true when `level` is at least 5 **and** `hasMap` is true?
- `level > 5 && hasMap`
- `level >= 5 || hasMap`
+ `level >= 5 && hasMap`
> "At least 5" means `>= 5`, and "and" means `&&`.
