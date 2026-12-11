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
