---
title: Make Currency Rules Explicit
kind: theory_practice
---
=== theory
JavaScript Number uses binary floating-point, so many decimal fractions cannot be represented exactly. A display format such as toFixed does not change that arithmetic model. For prices with two decimal places, validate text and convert to integer cents at the boundary. Avoid parsing with Number(text)*100 and assuming every multiplication rounds exactly.
=== task
Write parseCents(text) accepting a nonnegative decimal string with at most two fractional digits, no sign or exponent, and no surrounding whitespace. Convert using the whole and fractional text parts. Return null for invalid text or an unsafe integer result.
=== hint
Validate text first; pad the fractional part to two digits and add it to whole*100.
=== starter
function parseCents(text){}
=== solution
function parseCents(text) {
    if (typeof text !== "string" || !/^([0-9]+)([.][0-9]{1,2})?$/.test(text))
        return null;
    const [whole, fraction = ""] = text.split(".");
    const result = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    return Number.isSafeInteger(result) ? result : null;
}
=== tests
expr | Converts decimal text exactly | parseCents("0.29")===29&&parseCents("12.5")===1250&&parseCents("3")===300
expr | Rejects unsupported numeric syntax | parseCents("1e2")===null&&parseCents(" 2 ")===null&&parseCents("2.345")===null&&parseCents("-1")===null
=== quiz
? What does `0.1 + 0.2 === 0.3` evaluate to?
- `true`
+ `false`
> Neither 0.1 nor 0.2 is exact in binary floating point, so the sum is `0.30000000000000004`.

? What does this print?
```js
const x = 0.1 + 0.2;
const shown = x.toFixed(2);
console.log(shown, x === 0.3);
```
- `0.3 true`
+ `0.30 false`
- `0.30 true`
> `toFixed` returns a formatted string. It does not change the number `x`.

? What does this print?
```js
console.log(Math.floor(Number("0.29") * 100));
```
+ `28`
- `29`
- `29.000000000000004`
> `0.29 * 100` is `28.999999999999996`, so rounding down gives 28. That's why the lesson converts from the text parts instead.

? What does `"5".padEnd(2, "0")` evaluate to?
+ `"50"`
- `"05"`
- `"5"`
> `padEnd` adds characters on the right, so the fraction `5` in `12.5` means 50 cents.

? Which input should `parseCents` accept?
+ `"12.5"`
- `"1e2"`
- `" 2 "`
- `"2.345"`
> Exponents, surrounding whitespace and more than two fractional digits are all outside the contract.
