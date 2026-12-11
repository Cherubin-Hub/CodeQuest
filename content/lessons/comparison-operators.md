---
title: Comparison Operators
kind: theory_practice
---
=== theory
Comparison operators compare two values and always give back a **boolean**:

| Operator | Meaning                  | Example     | Result  |
|----------|--------------------------|-------------|---------|
| `===`    | equal                    | `5 === 5`   | `true`  |
| `!==`    | not equal                | `5 !== 3`   | `true`  |
| `>`      | greater than             | `5 > 8`     | `false` |
| `<`      | less than                | `5 < 8`     | `true`  |
| `>=`     | greater than or equal to | `5 >= 5`    | `true`  |
| `<=`     | less than or equal to    | `4 <= 3`    | `false` |

Always prefer `===` over `==`. The double version tries to convert types first, so `"5" == 5` is `true` — usually not what you want.
=== task
Given `score = 85` and `passMark = 70`, create:

- `passed` → is `score` greater than or equal to `passMark`?
- `perfect` → is `score` exactly `100`?

Print both on one line (output: `true false`).
=== hint
`const passed = score >= passMark;`
=== starter
const score = 85;
const passMark = 70;
// Your code here

=== solution
const score = 85;
const passMark = 70;
const passed = score >= passMark;
const perfect = score === 100;
console.log(passed, perfect);
=== tests
expr | passed is true | passed === true
expr | perfect is false | perfect === false
code | Uses >= | />=/
code | Uses === | /===/
output | Prints true false | true false
=== quiz
? What type of value does a comparison like `5 > 3` give back?
- A number
+ A boolean
- A string
> Comparisons always answer with `true` or `false`.

? What does `5 >= 5` evaluate to?
+ `true`
- `false`
> `>=` means "greater than **or equal to**", and 5 equals 5.

? What does this print?
```js
const score = 60;
console.log(score > 60, score < 100);
```
- `true true`
+ `false true`
- `false false`
> 60 is not greater than 60, but it is less than 100.

? Which checks that `lives` is exactly `0`?
- `lives = 0`
- `lives => 0`
+ `lives === 0`
> A single `=` assigns a value. `===` compares. (`=>` isn't a comparison at all.)

? What does `4 !== 3` evaluate to?
- `false`
+ `true`
> `!==` means "not equal", and 4 is not equal to 3.
