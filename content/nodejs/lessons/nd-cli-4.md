---
title: Step 4: Removing Notes
kind: theory_practice
xp: 15
---
=== theory
The last command, `remove <n>`, deletes a note by the number `list` shows. It's the riskiest command, so check the input before changing anything:

```js
const n = Number("2");    // 2
Number("two");            // NaN
Number.isInteger(2.5);    // false
```

- Not a whole number (or missing)? Explain how to use the command.
- A number, but no such note? Say so, and say how many notes there are.

Only when the input passes both checks do you touch the file. `splice` removes the item and hands it back, which is handy for the confirmation message:

```js
const shelf = ["atlas", "cookbook", "diary"];
const [removed] = shelf.splice(1, 1); // "cookbook"
```

Remember the user's numbers start at 1 while array indexes start at 0: note `n` lives at index `n - 1`. Every error message should end with exit code 1.
=== task
Handle the `remove` command in `run(args)`:

1. Turn `rest[0]` into a number. If it isn't an integer, print `Please give a note number, e.g. node index.js remove 2` and set `process.exitCode = 1`.
2. Load the notes. If the number is below 1 or above the number of notes, print `There is no note #<n>. You have <count> notes.` and set `process.exitCode = 1`.
3. Otherwise remove that note, save, and print `Removed note #<n>: <text>`.

This step starts with three saved notes and runs as `node index.js remove 2`, so it should print:

```
Removed note #2: water the ferns
```
=== hint
`const n = Number(rest[0]); if (!Number.isInteger(n)) { ... }` then `const [removed] = notes.splice(n - 1, 1);`.
=== setup
==> .argv <==
remove 2

==> notes.json <==
[
  "buy oat milk",
  "water the ferns",
  "return library books"
]
=== starter
import fs from "node:fs";

const USAGE = "Usage: node index.js <add|list|remove> [text]";
const NOTES_FILE = "notes.json";

function loadNotes() {
  if (!fs.existsSync(NOTES_FILE)) return [];
  return JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
}

function saveNotes(notes) {
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

function run(args) {
  const [command, ...rest] = args;

  if (!command) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (command === "add") {
    const text = rest.join(" ").trim();
    if (!text) {
      console.log("Please give the note some text.");
      process.exitCode = 1;
      return;
    }
    const notes = loadNotes();
    notes.push(text);
    saveNotes(notes);
    console.log(`Added note #${notes.length}: ${text}`);
    return;
  }

  if (command === "list") {
    const notes = loadNotes();
    if (notes.length === 0) {
      console.log("No notes yet. Add one with: node index.js add <text>");
      return;
    }
    console.log("Your notes:");
    notes.forEach((note, i) => console.log(`${i + 1}. ${note}`));
    return;
  }

  if (command === "remove") {
    // Step 4: validate the number, remove the note and save
    console.log(`Coming soon: ${command}`);
  } else {
    console.log(`Unknown command: ${command}`);
    console.log(USAGE);
    process.exitCode = 1;
  }
}

run(process.argv.slice(2));
=== solution
import fs from "node:fs";

const USAGE = "Usage: node index.js <add|list|remove> [text]";
const NOTES_FILE = "notes.json";

function loadNotes() {
  if (!fs.existsSync(NOTES_FILE)) return [];
  return JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
}

function saveNotes(notes) {
  fs.writeFileSync(NOTES_FILE, JSON.stringify(notes, null, 2));
}

function run(args) {
  const [command, ...rest] = args;

  if (!command) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (command === "add") {
    const text = rest.join(" ").trim();
    if (!text) {
      console.log("Please give the note some text.");
      process.exitCode = 1;
      return;
    }
    const notes = loadNotes();
    notes.push(text);
    saveNotes(notes);
    console.log(`Added note #${notes.length}: ${text}`);
    return;
  }

  if (command === "list") {
    const notes = loadNotes();
    if (notes.length === 0) {
      console.log("No notes yet. Add one with: node index.js add <text>");
      return;
    }
    console.log("Your notes:");
    notes.forEach((note, i) => console.log(`${i + 1}. ${note}`));
    return;
  }

  if (command === "remove") {
    const n = Number(rest[0]);
    if (!Number.isInteger(n)) {
      console.log("Please give a note number, e.g. node index.js remove 2");
      process.exitCode = 1;
      return;
    }
    const notes = loadNotes();
    if (n < 1 || n > notes.length) {
      console.log(`There is no note #${n}. You have ${notes.length} notes.`);
      process.exitCode = 1;
      return;
    }
    const [removed] = notes.splice(n - 1, 1);
    saveNotes(notes);
    console.log(`Removed note #${n}: ${removed}`);
    return;
  }

  console.log(`Unknown command: ${command}`);
  console.log(USAGE);
  process.exitCode = 1;
}

run(process.argv.slice(2));
=== tests
output | Note 2 is removed | Removed note #2: water the ferns
exitcode | A successful remove ends with exit code 0 | 0
expr | notes.json no longer has the note | JSON.stringify(JSON.parse($file("notes.json"))) === '["buy oat milk","return library books"]'
expr | A number that's too big is explained | (run(["remove", "9"]), $logs().at(-1) === "There is no note #9. You have 2 notes." && process.exitCode === 1)
expr | A missing or non-numeric number is explained | (process.exitCode = 0, run(["remove", "abc"]), run(["remove"]), $logs().slice(-2).every((l) => l === "Please give a note number, e.g. node index.js remove 2") && process.exitCode === 1)
