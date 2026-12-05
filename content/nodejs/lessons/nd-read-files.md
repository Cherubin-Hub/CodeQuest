---
title: Reading files
kind: theory_practice
---
=== theory
`fs.readFileSync(path)` reads a whole file and returns its contents. What you get back depends on whether you pass an **encoding**:

```js
import fs from "node:fs";

const raw = fs.readFileSync("shopping.txt");
console.log(raw);         // <Buffer 65 67 67 73 0a ...>
console.log(raw.length);  // number of bytes

const text = fs.readFileSync("shopping.txt", "utf8");
console.log(text);        // the readable text
```

Without an encoding you get a **Buffer**: the raw bytes. That is what you want for images or for counting bytes. With `"utf8"` Node decodes the bytes into a normal string.

Text files usually hold one item per line. Split the string on `"\n"` to get an array of lines. Calling `.trim()` first removes the final newline, so you do not end up with an empty last line:

```js
const items = text.trim().split("\n");
console.log(`${items.length} things to buy`);
```

The `Sync` in the name means the program waits until the file is read before moving on. That keeps scripts simple; you will meet the non-blocking versions later.
=== task
The weather station logs one reading per line in `readings.txt` (read-only): a day and a temperature separated by a comma.

1. Read the file **without** an encoding and print `Bytes: <n>` using the Buffer's `length`.
2. Read it again with `"utf8"`, trim it and split it into lines.
3. Print `Readings: 4` (the number of lines).
4. Print `Average: 15.5`, the average temperature.
5. Print `Warmest day: Thu at 19 degrees` for the highest reading.

So the last three lines are:

```
Readings: 4
Average: 15.5
Warmest day: Thu at 19 degrees
```
=== hint
`line.split(",")` gives `["Mon", "14"]`; turn the temperature into a number with `Number(...)`.
=== setup
==> readings.txt <==
Mon,14
Tue,17
Wed,12
Thu,19
=== starter
import fs from "node:fs";

// 1. Print the size in bytes
// 2. Read the text and split it into lines
// 3. Print the count, the average and the warmest day
=== solution
import fs from "node:fs";

const raw = fs.readFileSync("readings.txt");
console.log(`Bytes: ${raw.length}`);

const lines = fs.readFileSync("readings.txt", "utf8").trim().split("\n");
const readings = lines.map((line) => {
  const [day, temp] = line.split(",");
  return { day, temp: Number(temp) };
});

const total = readings.reduce((sum, r) => sum + r.temp, 0);
const warmest = readings.reduce((best, r) => (r.temp > best.temp ? r : best));

console.log(`Readings: ${readings.length}`);
console.log(`Average: ${total / readings.length}`);
console.log(`Warmest day: ${warmest.day} at ${warmest.temp} degrees`);
=== tests
expr | The first line shows the size in bytes | $logs()[0] === "Bytes: " + require("node:fs").readFileSync("readings.txt").length
expr | The count, average and warmest day are correct | $logs().slice(1).join("\n") === "Readings: 4\nAverage: 15.5\nWarmest day: Thu at 19 degrees"
code | You read the file as utf8 text | /readFileSync\([^)]*["']utf-?8["']/i
