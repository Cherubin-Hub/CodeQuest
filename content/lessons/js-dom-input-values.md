---
title: Read Input Values as Text
kind: theory_practice
---
=== theory
An input’s value is a string, even for many numeric controls. Read the live value property rather than the initial HTML value attribute. Validate empty text before Number conversion because Number("") equals zero. Convert explicitly, check finiteness and range, and return a deliberate invalid result.
=== task
Write readQuantity() reading #quantity. Return a nonnegative integer number, or null for empty, fractional, negative, or nonnumeric input. Trim surrounding spaces.
=== hint
Read .value, trim it, reject blank, then convert and validate.
=== starter
function readQuantity(){}
=== setup
{"runtime":"browser","html":"<label>Quantity <input id=\"quantity\" value=\"3\"></label>"}
=== solution
function readQuantity() {
    const text = document.querySelector("#quantity").value.trim();
    if (text === "")
        return null;
    const n = Number(text);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
}
=== tests
expr | Reads live valid values including zero | (()=>{const i=document.querySelector("#quantity");i.value=" 12 ";if(readQuantity()!==12)return false;i.value="0";return readQuantity()===0;})()
expr | Rejects invalid or blank values | (()=>{const i=document.querySelector("#quantity");return [""," ","-1","2.5","oops"].every(v=>{i.value=v;return readQuantity()===null;});})()
