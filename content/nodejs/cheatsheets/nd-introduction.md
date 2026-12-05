## Run a program
```bash
node index.js
node index.js Maple 8
```
Node runs the file from top to bottom. Extra words become command-line arguments.

## Printing
```js
console.log("Lamps lit:", 3);
console.log(`Only ${cakes} left`);
console.log("%s has %d muffins", "Tray A", 12);
```
```
Lamps lit: 3
Only 6 left
Tray A has 12 muffins
```
Several values are separated by a space.

## Errors and same-line output
```js
console.error("Something broke");
console.warn("Running low");
process.stdout.write("Loading");
console.log("... done");
```
| Call | Goes to | Adds a newline? |
|---|---|---|
| `console.log` | stdout | Yes |
| `console.error` / `console.warn` | stderr | Yes |
| `process.stdout.write` | stdout | No |

## Command-line arguments
```js
const [city, nights] = process.argv.slice(2);
const count = Number(nights);
```
Index 0 is `node`, index 1 is your file. Arguments are always strings.

## Environment variables
```js
const currency = process.env.CURRENCY ?? "EUR";
```
A missing variable is `undefined`, so give it a fallback.

## Exit codes
```js
process.exitCode = 1;
process.exit(1);
```
| Code | Meaning |
|---|---|
| `0` | success (the default) |
| `1` or more | something went wrong |

`process.exitCode` lets the program finish first; `process.exit()` stops immediately.

## About the machine
```js
console.log(process.platform);
console.log(process.version);
```
```
linux
v24.11.0
```
