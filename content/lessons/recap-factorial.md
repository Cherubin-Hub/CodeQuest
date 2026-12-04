---
title: Recap: Factorial
kind: mastery
---
=== theory
Loops repeat code: `for` when you know the count, `while` when you repeat until something changes, and `do...while` when the body must run at least once. `break` and `continue` steer a loop, nested loops handle grids, and an **accumulator** collects a result round by round.

The **factorial** of `n` (written `n!`) multiplies every whole number from `1` to `n`: `4! = 1 * 2 * 3 * 4 = 24`.
=== task
Given `n = 5`, use a loop to calculate the factorial step by step.

- Create an accumulator `factorial` that starts at `1`.
- Loop `i` from `1` to `n`, multiply `factorial` by `i` each round, and print `<i>! = <factorial>`.

Expected output:

```
1! = 1
2! = 2
3! = 6
4! = 24
5! = 120
```

After the loop, `factorial` must hold `120`.
=== hint
`factorial *= i;` inside the loop, then `` console.log(`${i}! = ${factorial}`); ``
=== starter
const n = 5;

// Your code here: create the accumulator and loop from 1 to n

=== solution
const n = 5;
let factorial = 1;

for (let i = 1; i <= n; i++) {
  factorial *= i;
  console.log(`${i}! = ${factorial}`);
}
=== tests
code | Uses a loop | /for\s*\(|while\s*\(/
nocode | Doesn't hard-code the answer | /120/
expr | factorial ends at 120 | factorial === 120
output | Prints every step | 1! = 1\n2! = 2\n3! = 6\n4! = 24\n5! = 120
