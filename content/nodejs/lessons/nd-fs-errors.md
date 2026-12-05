---
title: Handling file errors
kind: theory_practice
---
=== theory
Files go missing, names get mistyped, folders get moved. When `readFileSync` cannot find a file it **throws** an error, and an uncaught error crashes your program:

```
Error: ENOENT: no such file or directory, open 'menu.txt'
```

Wrap risky file work in `try...catch`. Every file-system error has a `code` property that tells you what went wrong, so you can handle the cases you expect and let the rest crash loudly:

```js
import fs from "node:fs";

try {
  const text = fs.readFileSync("menu.txt", "utf8");
  console.log(text);
} catch (err) {
  if (err.code === "ENOENT") {
    console.log("No menu yet, using today's specials");
  } else {
    throw err;
  }
}
```

| Code | Meaning |
|---|---|
| `ENOENT` | no such file or folder |
| `EISDIR` | expected a file but found a folder |
| `EEXIST` | it already exists |

If you only need to know whether something is there, `fs.existsSync(path)` returns `true` or `false` without throwing.
=== task
The board game club stores score sheets in the `scores` folder, but only `scores/tuesday.txt` exists so far.

1. Finish `loadSheet(night)`: read `scores/<night>.txt` as utf8 inside `try...catch`. If the error's `code` is `"ENOENT"`, print `No sheet for <night> yet` and return an empty string `""`. Re-throw any other error.
2. The given code prints how many players each sheet has. Keep it.
3. At the end, use `fs.existsSync` to check for the folder `scores/archive`; if it does not exist, print `Archive folder missing`.

Expected output:

```
tuesday: 2 players
No sheet for friday yet
friday: 0 players
Archive folder missing
```
=== hint
Put the `readFileSync` call in `try { return ... }` and check `err.code` inside `catch (err) { ... }`.
=== setup
==> scores/tuesday.txt <==
Mira 42
Jonas 37
=== starter
import fs from "node:fs";

function loadSheet(night) {
  // Handle a missing file here
  return fs.readFileSync(`scores/${night}.txt`, "utf8");
}

for (const night of ["tuesday", "friday"]) {
  const text = loadSheet(night);
  const players = text ? text.trim().split("\n").length : 0;
  console.log(`${night}: ${players} players`);
}

// Check for the scores/archive folder
=== solution
import fs from "node:fs";

function loadSheet(night) {
  try {
    return fs.readFileSync(`scores/${night}.txt`, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") {
      console.log(`No sheet for ${night} yet`);
      return "";
    }
    throw err;
  }
}

for (const night of ["tuesday", "friday"]) {
  const text = loadSheet(night);
  const players = text ? text.trim().split("\n").length : 0;
  console.log(`${night}: ${players} players`);
}

if (!fs.existsSync("scores/archive")) {
  console.log("Archive folder missing");
}
=== tests
output | The program handles the missing sheet | tuesday: 2 players\nNo sheet for friday yet\nfriday: 0 players\nArchive folder missing
expr | loadSheet returns "" for a missing night | loadSheet("sunday") === "" && $logs().includes("No sheet for sunday yet")
code | You checked the error's code | /\.code\s*===?\s*["']ENOENT["']/
code | You used existsSync | /existsSync\(/
