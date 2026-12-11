---
title: Test an Invariant across Many Cases
kind: theory_practice
---
=== theory
An invariant is a property that must remain true across operations. For a valid transfer, the sum of balances should be conserved and inputs should remain unchanged. Example tables can exercise many cases, but they are not a proof for all possible inputs. Use both concrete expected results and invariants to catch different kinds of mistakes.
=== task
Write conserved(before,after) for flat records of finite numeric balances. Return true when both totals are equal within 1e-9. Do not mutate either input. Empty records total zero.
=== hint
Reduce each record’s values from zero, then compare the totals with an explicit tolerance.
=== starter
function conserved(before,after){}
=== solution
function conserved(before, after) {
    const sum = record => Object.values(record).reduce((a, b) => a + b, 0);
    return Math.abs(sum(before) - sum(after)) <= 1e-9;
}
=== tests
expr | Accepts rearranged totals and rejects lost value | conserved({a:10,b:2},{a:5,b:7})&&!conserved({a:10},{a:9})&&conserved({},{})
=== quiz
? What is an invariant?
+ A property that must stay true across an operation
- A value that never changes in the program
- A test that always passes
> For a transfer, the total of all balances is the same before and after.

? What does this print?
```js
console.log(0.1 + 0.2 - 0.3 === 0, Math.abs(0.1 + 0.2 - 0.3) < 1e-9);
```
+ `false true`
- `true true`
- `false false`
> Floating-point sums can be off by a tiny amount, so totals are compared within a tolerance.

? What does `Object.values({}).reduce((s, v) => s + v, 0)` evaluate to?
- `undefined`
+ `0`
- It throws a `TypeError`
> With an initial value of 0, an empty record totals zero.

? Why aren't example tables enough to prove correctness?
- They can only test one case
+ They only check the cases you chose, not every possible input
- Tables can't contain numbers
> Examples give evidence, not proof. Invariants add a check that applies to every case you run.

? A buggy transfer sends money to the wrong account but keeps the total the same. Which check catches it?
- The conservation invariant
+ A concrete expected result for that transfer
> The total is conserved, so the invariant passes. Combining both kinds of checks catches different mistakes.
