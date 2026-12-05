---
title: Step 3: Listing Notes
kind: theory_practice
xp: 15
---
=== theory
Saved notes aren't much use if you can't see them. The `list` command prints them **numbered from 1**, because people count from 1, not 0:

```js
["sharpen pencils", "call the vet"].forEach((note, i) => {
  console.log(`${i + 1}. ${note}`);
});
```

```
1. sharpen pencils
2. call the vet
```

Those numbers matter: in the next step, `remove 2` will use them to pick a note.

Think about the empty case too. A blank screen leaves people wondering whether the command worked at all. A friendly message that also says what to do next is much better. Running `list` with nothing saved isn't an error, so the exit code stays 0.
=== task
Handle the `list` command in `run(args)`:

- Load the notes with `loadNotes()`.
- If there are none, print `No notes yet. Add one with: node index.js add <text>`.
- Otherwise print `Your notes:` and then one line per note: `<number>. <text>`, starting at 1.

`remove` still prints `Coming soon: remove`.

This step starts with three saved notes and runs as `node index.js list`, so it should print:

```
Your notes:
1. buy oat milk
2. water the ferns
3. return library books
```
=== hint
Add `if (command === "list") { ... return; }` next to the `add` block, and use `forEach((note, i) => ...)` with `i + 1`.
=== setup
==> .argv <==
list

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

  // Step 3: handle the list command here

  if (["list", "remove"].includes(command)) {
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
    console.log(`Coming soon: ${command}`);
  } else {
    console.log(`Unknown command: ${command}`);
    console.log(USAGE);
    process.exitCode = 1;
  }
}

run(process.argv.slice(2));
=== tests
output | The notes are listed with numbers | Your notes:\n1. buy oat milk\n2. water the ferns\n3. return library books
exitcode | list ends with exit code 0 | 0
expr | A newly added note shows up as number 4 | (run(["add", "oil", "the", "bike"]), run(["list"]), $logs().at(-1) === "4. oil the bike")
expr | An empty list prints the friendly message | typeof saveNotes === "function" && (saveNotes([]), run(["list"]), $logs().at(-1) === "No notes yet. Add one with: node index.js add <text>")
