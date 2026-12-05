---
title: Step 2: Adding Notes
kind: theory_practice
xp: 15
---
=== theory
Time to save something! Notes live in `notes.json` as a simple array of strings:

```json
["buy oat milk", "water the ferns"]
```

Two small helpers keep the file handling in one place:

- `loadNotes()` returns `[]` when the file doesn't exist yet (check with `fs.existsSync`), otherwise the parsed array.
- `saveNotes(notes)` writes the array back with `JSON.stringify(notes, null, 2)`.

A note's text can be several words. The shell splits them into separate arguments, so glue them back together:

```js
const [command, ...rest] = ["add", "feed", "the", "cat"];
const text = rest.join(" "); // "feed the cat"
```

Sync file functions are a fine choice here: a CLI does one job and exits, so there's nothing else to keep waiting.
=== task
Add `import fs from "node:fs";` at the top and a `NOTES_FILE` constant set to `"notes.json"`. Then:

1. Write `loadNotes()` and `saveNotes(notes)` as described in the theory.
2. Handle the `add` command in `run(args)`: join the remaining arguments with spaces.
   - If the text is empty, print `Please give the note some text.` and set `process.exitCode = 1`.
   - Otherwise load the notes, push the text, save, and print `Added note #<n>: <text>`, where `n` is the new number of notes.
3. `list` and `remove` keep printing `Coming soon: <command>`.

This step runs as `node index.js add buy oat milk` with no `notes.json` yet, so it should print:

```
Added note #1: buy oat milk
```
=== hint
`const [command, ...rest] = args;` and `const text = rest.join(" ").trim();`. In `loadNotes`, `if (!fs.existsSync(NOTES_FILE)) return [];`.
=== setup
==> .argv <==
add buy oat milk
=== starter
const USAGE = "Usage: node index.js <add|list|remove> [text]";

// Step 2: import fs, add NOTES_FILE, loadNotes() and saveNotes(notes)

function run(args) {
  const [command] = args;

  if (!command) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  // Step 2: handle the add command here

  if (["add", "list", "remove"].includes(command)) {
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

  if (["list", "remove"].includes(command)) {
    console.log(`Coming soon: ${command}`);
  } else {
    console.log(`Unknown command: ${command}`);
    console.log(USAGE);
    process.exitCode = 1;
  }
}

run(process.argv.slice(2));
=== tests
output | The note is added | Added note #1: buy oat milk
expr | notes.json holds the note | JSON.stringify(JSON.parse($file("notes.json"))) === '["buy oat milk"]'
expr | A second add appends to the file | (run(["add", "water", "the", "ferns"]), JSON.parse($file("notes.json"))[1] === "water the ferns" && $logs().at(-1) === "Added note #2: water the ferns")
expr | add with no text explains what's missing | (run(["add"]), $logs().at(-1) === "Please give the note some text." && process.exitCode === 1)
