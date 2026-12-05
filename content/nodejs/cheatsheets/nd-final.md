## Read lines from a file
```js
import fs from "node:fs";

const lines = fs
  .readFileSync("logs/app.log", "utf8")
  .split("\n")
  .filter((line) => line.trim() !== "");
```

## Split a line into parts
```js
const [time, level, ...words] = "08:15 WARN Flour stock low".split(" ");
const message = words.join(" ");
```
```
WARN
Flour stock low
```

## Count things
```js
const counts = { INFO: 0, WARN: 0, ERROR: 0 };
counts[level] = (counts[level] ?? 0) + 1;

for (const [key, value] of Object.entries(counts)) {
  console.log(`${key}: ${value}`);
}
```

## Validate a URL
```js
function isValidUrl(text) {
  try {
    const { protocol } = new URL(text);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
```

## Short codes and a Map
```js
import { randomUUID } from "node:crypto";

const links = new Map();
const code = randomUUID().slice(0, 6);
links.set(code, { url, visits: 0 });
links.get(code);
```

## Redirect
```js
res.redirect(link.url);        // 302 Found
res.redirect(301, link.url);   // permanent
```

## Allowed values
```js
const STATUSES = ["todo", "doing", "done"];
if (!STATUSES.includes(req.body.status)) {
  return res.status(400).json({ error: "status must be todo, doing or done" });
}
```

## Status code summary
| Code | When |
|---|---|
| 200 | read or update worked |
| 201 | created |
| 204 | deleted, no body |
| 302 | redirect |
| 400 | bad input |
| 404 | not found |
| 500 | server bug |
