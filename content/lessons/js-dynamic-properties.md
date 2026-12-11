---
title: Dynamic Keys & Object Entries
kind: theory_practice
---
=== theory
Bracket notation reads a property whose name is stored in a variable: `counts[color]`. A computed property name works when writing too. `Object.entries(record)` gives an array of `[key, value]` pairs. Keys such as `constructor` can collide with inherited properties; `Object.create(null)` makes a dictionary without a prototype.
=== task
Write `countTags(tags)` returning an object with a count for every string. Support empty input and keys such as `constructor` and `__proto__`. Do not change the input.
=== hint
Create the dictionary with Object.create(null), then increment counts[tag] using a zero fallback.
=== starter
function countTags(tags) {
  // Count by dynamic property name.
}
=== solution
function countTags(tags) {
    const counts = Object.create(null);
    for (const tag of tags)
        counts[tag] = (counts[tag] ?? 0) + 1;
    return counts;
}
=== tests
expr | Counts repeats | countTags(["a","b","a"]).a === 2 && countTags(["a","b"]).b === 1
expr | Handles empty input | Object.keys(countTags([])).length === 0
expr | Handles inherited-looking names safely | countTags(["constructor","__proto__","constructor"]).constructor === 2 && countTags(["__proto__"]).__proto__ === 1

=== quiz
? What does this print?
```js
const color = "red";
const counts = { red: 2 };
console.log(counts[color], counts.color);
```
+ `2 undefined`
- `2 2`
- `undefined 2`
> `counts[color]` uses the variable's value (`"red"`). `counts.color` looks for a property literally named `color`.

? With `const key = "hp";`, what is `{ [key]: 5 }`?
- `{ key: 5 }`
+ `{ hp: 5 }`
- `{ "[key]": 5 }`
> Square brackets in an object literal make a computed name: the key comes from the variable's value.

? What is in `d` after this runs?
```js
const d = {};
d.a = (d.a ?? 0) + 1;
d.a = (d.a ?? 0) + 1;
```
- `{ a: 1 }`
+ `{ a: 2 }`
- `{ a: NaN }`
> The first time `d.a` is `undefined`, so `?? 0` starts the count at zero. The second line adds 1 again.

? Why can `({})["constructor"]` surprise you when counting tags?
- It throws an error
+ A plain `{}` inherits a `constructor` function, so it isn't `undefined`
- It always returns `0`
> Plain objects inherit properties from `Object.prototype`. `Object.create(null)` makes a dictionary with no inherited keys.
