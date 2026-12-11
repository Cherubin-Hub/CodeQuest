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
