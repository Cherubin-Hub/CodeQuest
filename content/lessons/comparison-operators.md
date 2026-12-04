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
