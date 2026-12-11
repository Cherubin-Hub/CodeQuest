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
=== quiz
? What does this print?
```js
console.log(9007199254740993 + 2);
```
- `9007199254740995`
+ `9007199254740994`
- `9007199254740996`
> The literal is beyond `Number.MAX_SAFE_INTEGER` and is stored as `9007199254740992`, so the sum is off by one.

? What does `1n + 1` do?
- Returns `2n`
+ Throws a `TypeError`
- Returns `2`
> JavaScript refuses to mix BigInt and Number in arithmetic implicitly. Convert one side explicitly.

? What does `JSON.stringify({ n: 1n })` do?
- Returns `'{"n":1}'`
- Returns `'{"n":"1n"}'`
+ Throws a `TypeError`
> JSON has no BigInt type, so serializing one throws. APIs usually send large integers as decimal strings.

? What does `(10n / 3n).toString()` evaluate to?
- `"3.3333333333333335"`
+ `"3"`
- `"3.33"`
> BigInt division drops the fraction. BigInt is for whole numbers, not decimal arithmetic.

? What does `BigInt("1.5")` do?
- Returns `1n`
- Returns `2n`
+ Throws a `SyntaxError`
> `BigInt` only parses integer strings. It does not round fractional text.
