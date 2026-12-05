## CommonJS
```js
// greenhouse.js
function waterNeeded(plants) { return plants * 250; }
module.exports = { waterNeeded };

// index.js
const { waterNeeded } = require("./greenhouse.js");
```
`exports.waterNeeded = waterNeeded;` adds one export at a time.

## ES modules
```js
// rooms.js
export const OPENING_HOUR = 9;
export function isOpen(hour) { return hour >= OPENING_HOUR; }
export default function roomName(n) { return `Room ${n}`; }

// index.js
import roomName, { OPENING_HOUR, isOpen } from "./rooms.js";
```
| Export | Import |
|---|---|
| `export const x` (named) | `import { x } from "./file.js"` |
| `export default fn` | `import anyName from "./file.js"` |

Relative imports need the `.js` extension.

## Built-in modules
```js
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
```
| `os` member | Gives you |
|---|---|
| `os.platform()` | `"linux"`, `"darwin"`, `"win32"` |
| `os.cpus().length` | number of CPU cores |
| `os.EOL` | line ending for this system |

## Loading JSON
```js
import fs from "node:fs";
const menu = JSON.parse(fs.readFileSync("data/menu.json", "utf8"));
```
```js
const menu = require("./menu.json");
```
The second form works in CommonJS files.

## Module scope
```js
// tickets.js
let sold = 0;
export function sell() { return ++sold; }
```
- Top-level variables stay private unless exported.
- A module runs **once**; every importer shares the same copy.

## Where am I?
| Module type | Folder of this file | This file |
|---|---|---|
| ES module | `import.meta.dirname` | `import.meta.filename` |
| CommonJS | `__dirname` | `__filename` |
