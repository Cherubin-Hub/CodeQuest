## Read the command
```bash
node index.js add buy oat milk
```
```js
const [command, ...rest] = process.argv.slice(2);
const text = rest.join(" ");
```

## Fail politely
```js
console.log("Usage: node index.js <add|list|remove> [text]");
process.exitCode = 1;
```
| Exit code | Means |
|---|---|
| `0` | Success |
| `1` | Something went wrong |

## Load and save a JSON file
```js
import fs from "node:fs";

function loadNotes() {
  if (!fs.existsSync("notes.json")) return [];
  return JSON.parse(fs.readFileSync("notes.json", "utf8"));
}

function saveNotes(notes) {
  fs.writeFileSync("notes.json", JSON.stringify(notes, null, 2));
}
```

## Numbered list
```js
notes.forEach((note, i) => console.log(`${i + 1}. ${note}`));
```

## Validate and remove
```js
const n = Number(rest[0]);
if (!Number.isInteger(n) || n < 1 || n > notes.length) {
  console.log(`There is no note #${rest[0]}.`);
  process.exitCode = 1;
} else {
  const [removed] = notes.splice(n - 1, 1);
  saveNotes(notes);
}
```
User numbers start at 1, array indexes at 0.
