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

=== quiz
? What does `Object.entries({ a: 1, b: 2 })` return?
- `[ 'a', 'b' ]`
+ `[ [ 'a', 1 ], [ 'b', 2 ] ]`
- `{ a: 1, b: 2 }`
> `entries` gives an array of `[key, value]` pairs.

? What does `Object.values({ a: 1, b: 2 })` return?
- `[ 'a', 'b' ]`
- `3`
+ `[ 1, 2 ]`
> `values` returns just the values, in property order.

? `child` owns `own` and inherits `inh`. Which statement is true?
- Both `for...in` and `Object.keys(child)` see only `own`
+ `for...in` sees `own` and `inh`, while `Object.keys(child)` sees only `own`
- `Object.keys(child)` sees both, `for...in` sees only `own`
> `for...in` walks inherited enumerable properties. `Object.keys`, `values` and `entries` list only own ones.

? Which loop correctly destructures each pair?
- `for (const key, value of Object.entries(obj))`
+ `for (const [key, value] of Object.entries(obj))`
- `for (const {key, value} of Object.entries(obj))`
> Each entry is a two-item array, so use array destructuring `[key, value]`.
