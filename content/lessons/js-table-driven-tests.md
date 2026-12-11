---
title: Exercise a Contract with a Test Table
kind: theory_practice
---
=== theory
A table-driven test applies the same assertion to many inputs. Include cases that distinguish plausible wrong implementations: empty input, exact limits, negative values, and repeated calls. Use the contract to choose cases rather than copying the implementation’s control flow. Failures should identify the case so a regression is reproducible.
=== task
Write checkCases(fn,cases), where each case is {input,expected}. Call fn(input) and compare with Object.is. Return the indices of failing cases. A thrown fn call also counts as failure, and later cases must still run.
=== hint
Wrap each case in try/catch and append its index only when it fails.
=== starter
function checkCases(fn,cases){}
=== solution
function checkCases(fn, cases) {
    const failures = [];
    cases.forEach((c, i) => {
        try {
            if (!Object.is(fn(c.input), c.expected))
                failures.push(i);
        }
        catch {
            failures.push(i);
        }
    });
    return failures;
}
=== tests
expr | Identifies wrong values and throws | checkCases(n=>{if(n===2)throw new Error("x");return n*2;},[{input:1,expected:2},{input:2,expected:4},{input:3,expected:5}]).join()==="1,2"
expr | Uses correct numeric equality and handles empty tables | checkCases(()=>NaN,[{input:0,expected:NaN}]).length===0&&checkCases(()=>0,[]).length===0
=== quiz
? What does this print?
```js
console.log(NaN === NaN, Object.is(NaN, NaN));
```
- `true true`
- `false false`
+ `false true`
> With `===`, a case expecting `NaN` could never pass. `Object.is` compares it correctly.

? What does `Object.is(0, -0)` evaluate to?
- `true`
+ `false`
> `Object.is` distinguishes signed zero, so expected `0` does not match an actual `-0`.

? What does this print?
```js
const results = [];
for (const n of [1, 2, 3]) {
  try {
    if (n === 2) throw new Error("bad");
    results.push("ok" + n);
  } catch {
    results.push("fail" + n);
  }
}
console.log(results.join());
```
- `ok1,fail2`
- `ok1,ok3`
+ `ok1,fail2,ok3`
> The `try` is inside the loop, so one failing case is recorded and the loop continues.

? A `max(list)` implementation wrongly starts from `0`. Which case catches it?
+ `[-3, -1]`
- `[1, 5, 3]`
- `[7]`
> With only negative numbers, starting from 0 returns 0 instead of -1. Good tables include cases that tell wrong implementations apart.

? Why return the indices of failing cases rather than just `false`?
+ They identify which case failed so the regression can be reproduced
- Indices use less memory
- Booleans can't be returned from loops
> A bare `false` says something broke; an index tells you exactly which input to investigate.
