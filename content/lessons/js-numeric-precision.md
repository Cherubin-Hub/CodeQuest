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
