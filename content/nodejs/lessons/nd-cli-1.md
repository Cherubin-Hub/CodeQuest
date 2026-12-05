---
title: Step 1: Reading the Command
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first Node project: a **Notes CLI**, a tiny command-line app for jotting things down. Over four steps it will learn these commands:

```bash
node index.js add buy oat milk
node index.js list
node index.js remove 2
```

Everything after `node index.js` arrives in `process.argv.slice(2)`. The first word is the **command**, the rest are its arguments:

```js
const [command, ...rest] = ["add", "buy", "oat", "milk"];
// command → "add", rest → ["buy", "oat", "milk"]
```

Good CLIs explain themselves. With no command (or an unknown one) the program prints a usage line and finishes with **exit code 1**, so scripts can tell it failed. Setting `process.exitCode = 1` does that while still letting the program end normally.

All the logic lives in a `run(args)` function, so it's easy to test with any arguments.
=== task
Fill in `run(args)` in `index.js`:

1. Take the command from `args[0]`.
2. If there is **no command**: print the `USAGE` text and set `process.exitCode = 1`.
3. If the command is `add`, `list` or `remove`: print `Coming soon: <command>`.
4. Any other command: print `Unknown command: <command>`, then the `USAGE` text, and set `process.exitCode = 1`.

This step runs as plain `node index.js` (no arguments), so the program should print:

```
Usage: node index.js <add|list|remove> [text]
```
=== hint
`const [command] = args;` then `if (!command) { ... return; }`. An array helps: `["add", "list", "remove"].includes(command)`.
=== starter
const USAGE = "Usage: node index.js <add|list|remove> [text]";

function run(args) {
  // Step 1: read the command and print usage when it's missing or unknown
}

run(process.argv.slice(2));
=== solution
const USAGE = "Usage: node index.js <add|list|remove> [text]";

function run(args) {
  const [command] = args;

  if (!command) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (["add", "list", "remove"].includes(command)) {
    console.log(`Coming soon: ${command}`);
  } else {
    console.log(`Unknown command: ${command}`);
    console.log(USAGE);
    process.exitCode = 1;
  }
}

run(process.argv.slice(2));
=== tests
output | With no command, the usage line prints | Usage: node index.js <add|list|remove> [text]
exitcode | The exit code is 1 | 1
expr | Known commands say they're coming soon | (run(["list"]), $logs().at(-1) === "Coming soon: list")
expr | Unknown commands are reported with usage | (run(["fly"]), $logs().slice(-2).join("\n") === "Unknown command: fly\nUsage: node index.js <add|list|remove> [text]")
