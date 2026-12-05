---
title: Working with paths
kind: theory_practice
---
=== theory
File paths look like simple strings, but gluing them together by hand goes wrong quickly: doubled slashes, missing slashes, and Windows using `\` where Linux and macOS use `/`. The built-in **`path`** module does it correctly on every system.

```js
import path from "node:path";

const photo = "albums/summer/lake.jpg";
path.basename(photo);         // "lake.jpg"
path.extname(photo);          // ".jpg"
path.dirname(photo);          // "albums/summer"
path.join("albums", "winter", "snow.jpg"); // "albums/winter/snow.jpg"
path.resolve("albums");       // "/app/albums" (an absolute path)
```

`path.join` combines pieces with the right separator. `path.resolve` turns a path into an **absolute** one, starting from the current working folder (`/app` in CodeQuest).

`path.parse` splits a path into all its parts at once:

```js
path.parse("albums/summer/lake.jpg");
```

```
{ root: '', dir: 'albums/summer', base: 'lake.jpg', ext: '.jpg', name: 'lake' }
```
=== task
The hiking club stores trail maps in folders. Using `path` (imported from `"node:path"`) and the `trailFile` variable, print exactly:

```
File: ridge-loop.gpx
Type: .gpx
Folder: maps/alpine
Trail name: ridge-loop
Next map: maps/coastal/cliff-walk.gpx
Full path: /app/maps/alpine/ridge-loop.gpx
```

- Lines 1 to 3: `path.basename`, `path.extname` and `path.dirname` of `trailFile`.
- Line 4: the `name` property of `path.parse(trailFile)`.
- Line 5: `path.join("maps", "coastal", "cliff-walk.gpx")`.
- Line 6: `path.resolve(trailFile)`.
=== hint
`path.parse(trailFile).name` is the file name without its extension.
=== starter
import path from "node:path";

const trailFile = "maps/alpine/ridge-loop.gpx";

console.log(`File: ${trailFile}`);
// Print the other five lines
=== solution
import path from "node:path";

const trailFile = "maps/alpine/ridge-loop.gpx";

console.log(`File: ${path.basename(trailFile)}`);
console.log(`Type: ${path.extname(trailFile)}`);
console.log(`Folder: ${path.dirname(trailFile)}`);
console.log(`Trail name: ${path.parse(trailFile).name}`);
console.log(`Next map: ${path.join("maps", "coastal", "cliff-walk.gpx")}`);
console.log(`Full path: ${path.resolve(trailFile)}`);
=== tests
output | The program prints all six lines | File: ridge-loop.gpx\nType: .gpx\nFolder: maps/alpine\nTrail name: ridge-loop\nNext map: maps/coastal/cliff-walk.gpx\nFull path: /app/maps/alpine/ridge-loop.gpx
code | You used path.parse | /path\.parse\(/
code | You used path.join | /path\.join\(/
code | You used path.resolve | /path\.resolve\(/
