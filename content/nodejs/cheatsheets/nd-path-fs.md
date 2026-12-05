## Paths
```js
import path from "node:path";

path.join("albums", "winter", "snow.jpg");
path.resolve("albums");
path.parse("albums/summer/lake.jpg").name;
```
| Call on `"albums/summer/lake.jpg"` | Result |
|---|---|
| `path.basename(p)` | `"lake.jpg"` |
| `path.extname(p)` | `".jpg"` |
| `path.dirname(p)` | `"albums/summer"` |
| `path.parse(p).name` | `"lake"` |

`path.resolve` returns an absolute path from the working folder.

## Reading files
```js
import fs from "node:fs";

const bytes = fs.readFileSync("notes.txt");
const text = fs.readFileSync("notes.txt", "utf8");
const lines = text.trim().split("\n");
```
| Call | Returns |
|---|---|
| `readFileSync(p)` | a Buffer (raw bytes) |
| `readFileSync(p, "utf8")` | a string |

## Writing files
```js
fs.writeFileSync("greeting.txt", "Good morning!\n");
fs.appendFileSync("visits.log", "Visitor at gate A\n");
fs.writeFileSync("pantry.json", JSON.stringify(data, null, 2));
```
`writeFileSync` replaces the file; `appendFileSync` adds to the end. Add `"\n"` yourself.

## Handling errors
```js
try {
  const text = fs.readFileSync("menu.txt", "utf8");
} catch (err) {
  if (err.code === "ENOENT") console.log("No menu yet");
  else throw err;
}

if (fs.existsSync("archive")) { /* ... */ }
```
| `err.code` | Meaning |
|---|---|
| `ENOENT` | no such file or folder |
| `EISDIR` | it is a folder, not a file |
| `EEXIST` | it already exists |

## Folders
```js
fs.mkdirSync("garden/seeds/spring", { recursive: true });
fs.readdirSync("garden");
fs.statSync("garden").isDirectory();

for (const entry of fs.readdirSync("garden", { withFileTypes: true })) {
  console.log(entry.name, entry.isDirectory());
}
```
`recursive: true` creates missing parents and does not fail if the folder exists.
