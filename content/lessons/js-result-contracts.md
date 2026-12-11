---
title: Use Explicit Success and Failure Results
kind: theory_practice
---
=== theory
Some boundaries prefer a result object over exceptions for expected invalid input. Give success and failure distinct discriminants so callers cannot confuse an empty successful value with an error. Unexpected programming errors can still throw. Choose one documented convention per API rather than mixing null, false, strings and thrown errors arbitrarily.
=== task
Write parsePort(text) returning {ok:true,value} for decimal integer text from 1 through 65535, otherwise {ok:false,error:"Invalid port"}. Do not accept whitespace, signs, fractions, or exponents.
=== hint
Validate the text syntax before checking the numeric range.
=== starter
function parsePort(text){}
=== solution
function parsePort(text) {
    if (typeof text !== "string" || !/^[0-9]+$/.test(text))
        return { ok: false, error: "Invalid port" };
    const value = Number(text);
    return value >= 1 && value <= 65535 ? { ok: true, value } : { ok: false, error: "Invalid port" };
}
=== tests
expr | Handles valid boundaries | parsePort("1").value===1&&parsePort("65535").value===65535
expr | Keeps invalid results explicit | ["0","65536"," 80","1e2","2.5"].every(v=>{const r=parsePort(v);return r.ok===false&&r.error==="Invalid port";})
=== quiz
? Why give results an `ok` field instead of returning `null` on failure?
- It uses less memory
+ It separates success, even with a falsy value, from failure
- `null` can't be returned from functions
> A discriminant like `ok` makes callers check the outcome explicitly instead of guessing from the value.

? What does this print?
```js
console.log(Number(" 80"), Number("1e2"), Number("0x10"));
```
- `NaN NaN NaN`
+ `80 100 16`
- `80 1 0`
> `Number` accepts whitespace, exponents and hex, so it can't enforce a strict decimal format on its own.

? What does `parseInt("2.5")` return?
+ `2`
- `2.5`
- `NaN`
> `parseInt` stops at the first non-digit and silently accepts the fraction. Validate the whole text first.

? Which text is a valid port?
- `"0"`
- `"65536"`
- `"+80"`
+ `"65535"`
> Ports run from 1 to 65535 and the contract rejects signs.

? When is throwing still appropriate in a result-object API?
+ For unexpected programming errors, not for expected invalid input
- Whenever the input is invalid
- Never; everything must be a result object
> Expected failures get `{ ok: false }`. Bugs in the program can still throw.
