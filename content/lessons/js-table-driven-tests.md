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
