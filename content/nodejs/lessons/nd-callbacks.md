---
title: Error-First Callbacks
kind: theory_practice
---
=== theory
Before promises existed, Node's async functions reported back through a **callback**: a function you pass in, which Node calls when the work is done. Node's convention is the **error-first callback**: the first argument is an error (or `null` if all went well), and the result comes second.

```js
import fs from "node:fs";

fs.readFile("orders.txt", "utf8", (err, text) => {
  if (err) {
    console.log("No luck:", err.code);
    return;
  }
  console.log("Orders file has", text.length, "characters");
});

console.log("Asked for the file...");
```

```
Asked for the file...
Orders file has 58 characters
```

Notice the last line printed *first*. `fs.readFile` doesn't block: it starts the read, your code carries on, and the callback runs later from the event loop. Always check `err` before touching the result, and `return` early so the success code never runs with missing data.
=== task
A coffee roaster keeps one bean per line in `beans.txt`. In `index.js`, write a function `countLines(file)` that uses **`fs.readFile`** (the callback version, not `readFileSync`) with `"utf8"`:

- On error, print `<file> failed: <err.code>`, e.g. `roasts.txt failed: ENOENT`
- On success, print `<file>: <n> lines`, where `n` is the number of lines after trimming the text, e.g. `beans.txt: 4 lines`

Then call `countLines("beans.txt")` and `countLines("roasts.txt")` (that file doesn't exist), and **after** both calls print `Reading files...`. That line should come out first.
=== hint
Inside the callback: `if (err) { console.log(...); return; }`, then `text.trim().split("\n").length`.
=== setup
==> beans.txt <==
Ethiopia Guji
Colombia Huila
Kenya Nyeri
Guatemala Antigua
=== starter
import fs from "node:fs";

function countLines(file) {
  // Read the file with fs.readFile and an error-first callback
}

countLines("beans.txt");
countLines("roasts.txt");
console.log("Reading files...");
=== solution
import fs from "node:fs";

function countLines(file) {
  fs.readFile(file, "utf8", (err, text) => {
    if (err) {
      console.log(`${file} failed: ${err.code}`);
      return;
    }
    const lines = text.trim().split("\n").length;
    console.log(`${file}: ${lines} lines`);
  });
}

countLines("beans.txt");
countLines("roasts.txt");
console.log("Reading files...");
=== tests
expr | Reading files... prints first | $logs()[0] === "Reading files..."
includes | beans.txt has 4 lines | beans.txt: 4 lines
includes | The missing file reports ENOENT | roasts.txt failed: ENOENT
code | You used the callback version of fs.readFile | /fs\.readFile\(/
nocode | You didn't use readFileSync | /readFileSync/
