---
title: Recap: Files and Paths
kind: mastery
---
=== theory
You can now steer around the file system: `path` builds and takes apart paths safely, `readFileSync` reads text or raw bytes, `writeFileSync` and `appendFileSync` save data, `try...catch` with `err.code` handles missing files, and `mkdirSync`, `readdirSync` and `statSync` manage folders. Let's combine them to build an index for a recipe box.
=== task
The `recipes` folder holds recipe files (read-only). Each `.txt` file lists one ingredient per line.

1. List `recipes` and keep only files whose `path.extname` is `".txt"` (skip `README.md`).
2. For each one, read it and count its ingredients (lines). Print `<name>: <n> ingredients`, where `<name>` is the file name without extension (use `path.parse`).
3. Create the folder `output` with `{ recursive: true }`.
4. Write an array of `{ name, ingredients }` objects to `output/index.json` using `JSON.stringify(list, null, 2)`. Build the path with `path.join("output", "index.json")`.
5. Print `Indexed 2 recipes into output/index.json`.

Expected output:

```
pancakes: 4 ingredients
tomato-soup: 3 ingredients
Indexed 2 recipes into output/index.json
```
=== hint
Use `path.join("recipes", file)` to read each recipe, and `.trim().split("\n").length` to count lines.
=== setup
==> recipes/pancakes.txt <==
flour
milk
eggs
butter

==> recipes/tomato-soup.txt <==
tomatoes
onion
stock

==> recipes/README.md <==
One ingredient per line, please.
=== starter
import fs from "node:fs";
import path from "node:path";

const list = [];

// 1. Find the .txt recipes
// 2. Count and print the ingredients
// 3. Create the output folder
// 4. Save output/index.json
// 5. Print the summary
=== solution
import fs from "node:fs";
import path from "node:path";

const list = [];
const files = fs.readdirSync("recipes").filter((file) => path.extname(file) === ".txt");

for (const file of files) {
  const text = fs.readFileSync(path.join("recipes", file), "utf8");
  const ingredients = text.trim().split("\n").length;
  const { name } = path.parse(file);
  list.push({ name, ingredients });
  console.log(`${name}: ${ingredients} ingredients`);
}

fs.mkdirSync("output", { recursive: true });
const target = path.join("output", "index.json");
fs.writeFileSync(target, JSON.stringify(list, null, 2));

console.log(`Indexed ${list.length} recipes into ${target}`);
=== tests
output | The program prints each recipe and the summary | pancakes: 4 ingredients\ntomato-soup: 3 ingredients\nIndexed 2 recipes into output/index.json
expr | output/index.json holds the index | JSON.stringify(JSON.parse($file("output/index.json"))) === '[{"name":"pancakes","ingredients":4},{"name":"tomato-soup","ingredients":3}]'
expr | The JSON is indented with 2 spaces | $file("output/index.json").includes('\n  {\n    "name"')
code | You used path.extname and path.parse | /path\.extname\([\s\S]*path\.parse\(|path\.parse\([\s\S]*path\.extname\(/
