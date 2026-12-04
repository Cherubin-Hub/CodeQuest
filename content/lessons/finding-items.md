---
title: Finding Items
kind: theory_practice
---
=== theory
Need to know if something is in an array, or where? Arrays have methods for that:

```js
const tools = ["hammer", "wrench", "laser"];

console.log(tools.indexOf("wrench")); // 1  (its index)
console.log(tools.indexOf("spoon"));  // -1 (not found)
console.log(tools.includes("laser")); // true
console.log(tools.includes("spoon")); // false
console.log(tools.join(" + "));       // hammer + wrench + laser
console.log(tools.join());            // hammer,wrench,laser
```

- `indexOf(x)` gives the index of the first match, or `-1` if there is none.
- `includes(x)` simply answers yes or no with a boolean — great inside an `if`.
- `join(sep)` glues all items into **one string**, with `sep` between them. Without an argument it uses a comma.
=== task
You're given a `badges` array.

1. Print the index of `"Speedrunner"`.
2. Print the index of `"Ninja"`.
3. Print whether the array includes `"Night Owl"`.
4. Print all badges joined with `" / "`.
5. Write a function `hasBadge(name)` that **returns** `true` if `badges` contains `name`, otherwise `false`.

Expected output:

```
2
-1
true
Bug Hunter / Night Owl / Speedrunner / Helper
```
=== hint
`badges.join(" / ")` — and inside your function: `return badges.includes(name);`
=== starter
const badges = ["Bug Hunter", "Night Owl", "Speedrunner", "Helper"];

// Print the four values

// Write hasBadge(name)

=== solution
const badges = ["Bug Hunter", "Night Owl", "Speedrunner", "Helper"];

console.log(badges.indexOf("Speedrunner"));
console.log(badges.indexOf("Ninja"));
console.log(badges.includes("Night Owl"));
console.log(badges.join(" / "));

function hasBadge(name) {
  return badges.includes(name);
}
=== tests
code | Uses indexOf | /\.indexOf\(/
code | Uses join | /\.join\(/
expr | hasBadge works | typeof hasBadge === 'function' && hasBadge('Helper') === true && hasBadge('Bug Hunter') === true && hasBadge('Ninja') === false
output | Prints the four results | 2\n-1\ntrue\nBug Hunter / Night Owl / Speedrunner / Helper
