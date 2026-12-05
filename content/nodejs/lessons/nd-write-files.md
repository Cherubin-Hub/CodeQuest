---
title: Writing files
kind: theory_practice
---
=== theory
Writing is the mirror image of reading.

- `fs.writeFileSync(path, text)` creates the file, or **replaces** everything in it if it already exists.
- `fs.appendFileSync(path, text)` adds text to the **end** of a file, creating it if needed. Perfect for logs.

```js
import fs from "node:fs";

fs.writeFileSync("greeting.txt", "Good morning!\n");
fs.appendFileSync("visits.log", "Visitor at gate A\n");
fs.appendFileSync("visits.log", "Visitor at gate B\n");
```

Remember to add `"\n"` yourself: neither function adds line breaks.

To save structured data, convert it to JSON first. `JSON.stringify(value, null, 2)` produces nicely indented JSON that people can read and edit:

```js
const shelf = [{ jar: "Honey", count: 4 }];
fs.writeFileSync("pantry.json", JSON.stringify(shelf, null, 2));
```

```json
[
  {
    "jar": "Honey",
    "count": 4
  }
]
```

The `null` means "keep every property" and `2` is the number of spaces per indent level. Later, `JSON.parse` turns the file back into the same array.
=== task
The pet shelter wants its records on disk.

1. Write the `pets` array to `adoptions.json` using `JSON.stringify(pets, null, 2)`.
2. For every pet whose `adopted` is `true`, append the line `<name> was adopted` plus `"\n"` to `log.txt` with `fs.appendFileSync`.
3. Print `Saved 3 pets, 2 adopted` (count them from the array).

Afterwards `log.txt` must contain exactly:

```
Biscuit was adopted
Pepper was adopted
```
=== hint
`pets.filter((p) => p.adopted)` gives the adopted pets; loop over them and append one line each.
=== starter
import fs from "node:fs";

const pets = [
  { name: "Biscuit", species: "dog", adopted: true },
  { name: "Pepper", species: "cat", adopted: true },
  { name: "Noodle", species: "rabbit", adopted: false },
];

// 1. Save pets to adoptions.json
// 2. Append a line to log.txt for each adopted pet
// 3. Print the summary
=== solution
import fs from "node:fs";

const pets = [
  { name: "Biscuit", species: "dog", adopted: true },
  { name: "Pepper", species: "cat", adopted: true },
  { name: "Noodle", species: "rabbit", adopted: false },
];

fs.writeFileSync("adoptions.json", JSON.stringify(pets, null, 2));

const adopted = pets.filter((p) => p.adopted);
for (const pet of adopted) {
  fs.appendFileSync("log.txt", `${pet.name} was adopted\n`);
}

console.log(`Saved ${pets.length} pets, ${adopted.length} adopted`);
=== tests
expr | adoptions.json holds the pets as indented JSON | $file("adoptions.json") === JSON.stringify(pets, null, 2)
expr | log.txt lists the adopted pets | $file("log.txt") === "Biscuit was adopted\nPepper was adopted\n"
output | The summary is printed | Saved 3 pets, 2 adopted
code | You used appendFileSync | /appendFileSync\(/
