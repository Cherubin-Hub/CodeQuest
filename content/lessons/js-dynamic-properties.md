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
