---
title: Enumerate a Record
kind: theory_practice
---
=== theory
Object.entries turns own enumerable string properties into pairs. A loop can destructure each pair as `[key,value]`. Unlike for...in, these helpers do not walk inherited enumerable properties. Enumeration is useful for settings, counters and small dictionaries; do not assume every object property, including Symbols, appears here.
=== task
Write sumOwnValues(record) summing its own enumerable numeric values. Ignore inherited values; inputs otherwise contain only numbers.
=== hint
Object.values gives only the values you need for this total.
=== starter
function sumOwnValues(record){}
=== solution
function sumOwnValues(record) {
    let total = 0;
    for (const value of Object.values(record))
        total += value;
    return total;
}
=== tests
expr | Sums own fields | sumOwnValues({a:3,b:7})===10&&sumOwnValues({})===0
expr | Ignores inherited fields | (()=>{const r=Object.create({hidden:100});r.own=2;return sumOwnValues(r)===2;})()
