---
title: Loading JSON data
kind: theory_practice
---
=== theory
Programs often keep data in **JSON** files. Node gives you a few ways to load one.

In a **CommonJS** file, `require` understands JSON directly:

```js
const menu = require("./menu.json");
```

In an **ES module**, the most flexible way is to read the file as text with the `fs` module and turn it into JavaScript values with `JSON.parse`:

```js
import fs from "node:fs";

const text = fs.readFileSync("data/menu.json", "utf8");
const menu = JSON.parse(text);
console.log(menu[0].dish);
```

`readFileSync` returns the file's contents, and `"utf8"` asks for a string rather than raw bytes. The path is relative to the folder you run `node` from. (You will learn much more about `fs` in the next chapter.)

You may also see `import menu from "./menu.json" with { type: "json" };`. It works in modern Node, but reading with `fs` lets you choose the file at runtime and reload it later, so we will use that approach.
=== task
The coffee roaster keeps its beans in `data/beans.json` (read-only tab).

1. Import `fs` from `"node:fs"`.
2. Read the file with `fs.readFileSync("data/beans.json", "utf8")` and parse it into a variable called `beans`.
3. Print `Loaded 3 beans` (use `beans.length`).
4. For each bean with `stock` greater than 0, print `<name> (<origin>): <stock> bags`.

Expected output:

```
Loaded 3 beans
Highland Dawn (Ethiopia): 12 bags
Cloud Terrace (Colombia): 7 bags
```
=== hint
`beans.filter((b) => b.stock > 0)` gives the beans in stock; loop over them with `for...of`.
=== setup
==> data/beans.json <==
[
  { "name": "Highland Dawn", "origin": "Ethiopia", "roast": "light", "stock": 12 },
  { "name": "Ember Road", "origin": "Brazil", "roast": "dark", "stock": 0 },
  { "name": "Cloud Terrace", "origin": "Colombia", "roast": "medium", "stock": 7 }
]
=== starter
// Load the beans from data/beans.json instead of using an empty array
const beans = [];

console.log(`Loaded ${beans.length} beans`);
// Print the beans that are in stock
=== solution
import fs from "node:fs";

const beans = JSON.parse(fs.readFileSync("data/beans.json", "utf8"));

console.log(`Loaded ${beans.length} beans`);
for (const bean of beans.filter((b) => b.stock > 0)) {
  console.log(`${bean.name} (${bean.origin}): ${bean.stock} bags`);
}
=== tests
output | The program prints the count and the beans in stock | Loaded 3 beans\nHighland Dawn (Ethiopia): 12 bags\nCloud Terrace (Colombia): 7 bags
expr | beans holds the parsed array | Array.isArray(beans) && beans.length === 3 && beans[1].name === "Ember Road"
code | You parsed the file with JSON.parse | /JSON\.parse\(/
code | You read the file with fs | /readFileSync\(/
