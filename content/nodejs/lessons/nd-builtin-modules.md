---
title: Built-in modules
kind: theory_practice
---
=== theory
Node ships with a toolbox of **built-in modules**: `fs` for files, `path` for file paths, `http` for servers, `os` for facts about the computer, and more. Nothing needs installing, you just import them.

Write built-in names with the **`node:` prefix**. It makes it obvious the module comes with Node, and it can never be confused with a package someone installed.

```js
import os from "node:os";

console.log(os.platform());
console.log(os.cpus().length);
console.log(os.homedir());
```

A few useful members of `os`:

| Member | Gives you |
|---|---|
| `os.platform()` | `"linux"`, `"darwin"` (macOS) or `"win32"` |
| `os.cpus()` | an array with one entry per CPU core |
| `os.EOL` | the line ending: `"\n"`, or `"\r\n"` on Windows |
| `os.homedir()` | the user's home folder |

`os.EOL` is handy when you build text that will be saved to a file, because each system expects its own line ending.

CodeQuest runs your code on a small virtual Linux machine with 4 cores, so expect `linux` and `4` here.
=== task
Write a status report for the space station's computer.

1. Import `os` from `"node:os"`.
2. Print `Station computer: <platform>` using `os.platform()`.
3. Print `CPU cores: <n>` using `os.cpus().length`.
4. Join the array `["Oxygen: OK", "Power: OK"]` with `os.EOL` and print the result with one `console.log`.

In CodeQuest the output is:

```
Station computer: linux
CPU cores: 4
Oxygen: OK
Power: OK
```
=== hint
`checks.join(os.EOL)` turns the array into one string with a line break between items.
=== starter
const checks = ["Oxygen: OK", "Power: OK"];

// Import os, then print the platform, the core count and the joined checks
=== solution
import os from "node:os";

const checks = ["Oxygen: OK", "Power: OK"];

console.log(`Station computer: ${os.platform()}`);
console.log(`CPU cores: ${os.cpus().length}`);
console.log(checks.join(os.EOL));
=== tests
expr | The platform line is correct | $logs()[0] === "Station computer: " + require("node:os").platform()
expr | The core count line is correct | $logs()[1] === "CPU cores: " + require("node:os").cpus().length
expr | The checks are printed on two lines | $logs()[2] === "Oxygen: OK" && $logs()[3] === "Power: OK"
code | You imported os with the node: prefix | /from\s*["']node:os["']/
code | You used os.EOL | /os\.EOL/
