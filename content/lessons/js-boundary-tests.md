---
title: Test the Exact Boundary
kind: theory_practice
---
=== theory
A condition such as age >= 18 has three important nearby cases: below the boundary, exactly at it, and above it. Testing only a typical successful value can miss a wrong > operator. Small examples act as a specification. Repeat this technique for ranges, loop limits, budgets, and array indices.
=== task
Repair canRegister(age) to return true at age 18 and above, false below 18. Inputs are nonnegative whole-number ages.
=== hint
An inclusive lower bound uses >=.
=== starter
function canRegister(age){return age>18;}
=== solution
function canRegister(age) {
    return age >= 18;
}
=== tests
expr | Checks below, at, and above the boundary | !canRegister(17)&&canRegister(18)&&canRegister(19)
expr | Handles the lower end | !canRegister(0)
