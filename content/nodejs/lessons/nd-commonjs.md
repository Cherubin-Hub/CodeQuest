---
title: CommonJS modules
kind: theory_practice
---
=== theory
As a program grows, you split it into several files called **modules**. Node's original module system is **CommonJS**. It has two halves:

- A file **shares** values by putting them on `module.exports`.
- Another file **loads** them with `require("./file.js")`, which returns whatever was exported.

```js
// greenhouse.js
function waterNeeded(plants) {
  return plants * 250;
}
module.exports = { waterNeeded };
```

```js
// index.js
const { waterNeeded } = require("./greenhouse.js");
console.log(`${waterNeeded(4)} ml today`);
```

```
1000 ml today
```

The path starts with `./`, meaning "next to this file". Without it, Node looks for a built-in module or an installed package instead.

Anything you do not export stays private to its file. You can also add exports one at a time with `exports.waterNeeded = waterNeeded;`, which does the same job for single values. You will meet CommonJS in many existing projects, so it is worth recognising.
=== task
The plant shop's code is split across two files.

1. In `plants.js`, export `SHOP_NAME` and `formatPlant` using `module.exports`.
2. In `index.js`, load them with `require("./plants.js")`.
3. Print the shop name, then the result of `formatPlant("Fern", 12)` and `formatPlant("Cactus", 7.5)`, so the output is:

```
Leafy Corner
Fern - 12.00 euros
Cactus - 7.50 euros
```
=== hint
End `plants.js` with `module.exports = { SHOP_NAME, formatPlant };` and destructure the same names from `require(...)` in `index.js`.
=== starter
==> index.js <==
// Load SHOP_NAME and formatPlant from plants.js, then print the three lines

==> plants.js <==
const SHOP_NAME = "Leafy Corner";

function formatPlant(name, price) {
  return `${name} - ${price.toFixed(2)} euros`;
}

// Export SHOP_NAME and formatPlant here
=== solution
==> index.js <==
const { SHOP_NAME, formatPlant } = require("./plants.js");

console.log(SHOP_NAME);
console.log(formatPlant("Fern", 12));
console.log(formatPlant("Cactus", 7.5));

==> plants.js <==
const SHOP_NAME = "Leafy Corner";

function formatPlant(name, price) {
  return `${name} - ${price.toFixed(2)} euros`;
}

module.exports = { SHOP_NAME, formatPlant };
=== tests
output | The program prints the shop and two plants | Leafy Corner\nFern - 12.00 euros\nCactus - 7.50 euros
expr | plants.js exports formatPlant | typeof $exports("plants.js").formatPlant === "function" && $exports("plants.js").formatPlant("Ivy", 4) === "Ivy - 4.00 euros"
code | index.js uses require | /require\(\s*["']\.\/plants(\.js)?["']\s*\)/
code | plants.js uses module.exports or exports | /module\.exports|exports\.\w+\s*=/
