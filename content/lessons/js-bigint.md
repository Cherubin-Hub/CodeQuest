---
title: Use BigInt for Large Integer Arithmetic
kind: theory_practice
---
=== theory
BigInt represents integers beyond Number’s safe integer range. A literal ends with n, and BigInt(text) parses an integer string. Do not mix BigInt and Number arithmetic implicitly. JSON.stringify does not serialize BigInt by default, so an API boundary often represents a large integer as a decimal string. BigInt is not a replacement for decimal floating-point.
=== task
Write addLargeIntegers(a,b), accepting valid decimal integer strings and returning their exact sum as a string. Do not convert through Number.
=== hint
Parse both strings with BigInt and stringify their sum.
=== starter
function addLargeIntegers(a,b){}
=== solution
function addLargeIntegers(a, b) {
    return String(BigInt(a) + BigInt(b));
}
=== tests
expr | Preserves values beyond safe Number precision | addLargeIntegers("9007199254740993","2")==="9007199254740995"
expr | Handles signs and zero | addLargeIntegers("-10","3")==="-7"&&addLargeIntegers("0","0")==="0"
