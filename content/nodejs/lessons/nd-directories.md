---
title: Working with folders
kind: theory_practice
---
=== theory
The `fs` module handles folders too.

- `fs.mkdirSync(path, { recursive: true })` creates a folder **and any missing parent folders**. With `recursive` it also does nothing (instead of throwing `EEXIST`) when the folder is already there.
- `fs.readdirSync(path)` returns the names inside a folder, as an array of strings.
- `fs.statSync(path)` returns details about a file or folder, such as `.isDirectory()`, `.isFile()` and `.size`.

When you need to know which entries are folders, ask `readdirSync` for **Dirent** objects with `withFileTypes: true`. Each one has a `name` and its own `isDirectory()` method, so you do not need a separate `statSync` call per entry:

```js
import fs from "node:fs";

fs.mkdirSync("garden/seeds/spring", { recursive: true });

for (const entry of fs.readdirSync("garden", { withFileTypes: true })) {
  const kind = entry.isDirectory() ? "folder" : "file";
  console.log(`${entry.name} is a ${kind}`);
}
```

```
seeds is a folder
```

Entries come back in alphabetical order here; on a real disk the order can vary, so sort the array if order matters.
=== task
The sports club keeps its files in the `club` folder (see the read-only tabs).

1. Create the folder `club/reports/2026` with `mkdirSync` and `{ recursive: true }`.
2. List `club` with `readdirSync` and `{ withFileTypes: true }`. For each entry print `[dir] <name>` for folders or `[file] <name>` for files.
3. Print `Teams: <n>`, the number of entries in `club/teams`.
4. Print `reports is a folder: <true/false>` using `fs.statSync("club/reports").isDirectory()`.

Expected output:

```
[file] notes.txt
[dir] photos
[dir] reports
[dir] teams
Teams: 2
reports is a folder: true
```
=== hint
Create the folder **before** listing `club`, otherwise `reports` will not appear.
=== setup
==> club/notes.txt <==
Training moves to the east field on Saturdays.

==> club/teams/hockey.txt <==
Captain: Priya

==> club/teams/rowing.txt <==
Captain: Tomas

==> club/photos/captions.txt <==
Spring cup final, 3-2 win.
=== starter
import fs from "node:fs";

// 1. Create club/reports/2026
// 2. List club with file types
// 3. Count the teams
// 4. Check that reports is a folder
=== solution
import fs from "node:fs";

fs.mkdirSync("club/reports/2026", { recursive: true });

for (const entry of fs.readdirSync("club", { withFileTypes: true })) {
  const label = entry.isDirectory() ? "dir" : "file";
  console.log(`[${label}] ${entry.name}`);
}

console.log(`Teams: ${fs.readdirSync("club/teams").length}`);
console.log(`reports is a folder: ${fs.statSync("club/reports").isDirectory()}`);
=== tests
output | The program lists the club folder | [file] notes.txt\n[dir] photos\n[dir] reports\n[dir] teams\nTeams: 2\nreports is a folder: true
expr | club/reports/2026 was created | require("node:fs").statSync("club/reports/2026").isDirectory()
code | You used withFileTypes | /withFileTypes:\s*true/
code | You created the folders recursively | /recursive:\s*true/
