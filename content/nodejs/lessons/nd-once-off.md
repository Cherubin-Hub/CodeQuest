---
title: once, off and listenerCount
kind: theory_practice
---
=== theory
Listeners added with `on` stay forever. Sometimes you want less:

- `emitter.once(name, fn)` runs `fn` the **first** time the event fires, then removes it automatically.
- `emitter.off(name, fn)` removes a listener you added earlier (`removeListener` is the older name for the same thing). You must pass the **same function**, so give it a name instead of writing an inline arrow.
- `emitter.listenerCount(name)` tells you how many listeners an event has right now.

```js
import { EventEmitter } from "node:events";

const club = new EventEmitter();

club.once("goal", (player) => console.log(`First goal of the season: ${player}!`));

function cheer(player) {
  console.log(`Goal by ${player}`);
}
club.on("goal", cheer);

club.emit("goal", "Mara");
club.off("goal", cheer);
club.emit("goal", "Leo");

console.log(club.listenerCount("goal"));
```

```
First goal of the season: Mara!
Goal by Mara
0
```

The second goal prints nothing: the `once` listener already removed itself and `cheer` was switched off. Cleaning up listeners you no longer need prevents duplicate messages and memory leaks.
=== task
In `index.js` a space station emitter called `station` is ready. Add the listeners where the comments say:

1. A **`once`** listener for `docked` that prints `First arrival: <ship>`.
2. A named function `logAlert(level)` that prints `Alert: <level>`, added with `station.on("alert", logAlert)`.
3. After the first alert is emitted, remove `logAlert` with **`off`** (the comment shows where).

At the end the program prints the number of `alert` listeners. Expected output:

```
First arrival: Kestrel
Alert: low oxygen
Alert listeners: 0
```
=== hint
`station.once("docked", (ship) => ...)` and `station.off("alert", logAlert);`. Inline arrows can't be removed with `off`, so `logAlert` must be a named function.
=== starter
import { EventEmitter } from "node:events";

const station = new EventEmitter();

// 1. once listener for "docked"

// 2. logAlert function + on("alert", logAlert)

station.emit("docked", "Kestrel");
station.emit("docked", "Halley");

station.emit("alert", "low oxygen");
// 3. Remove logAlert here
station.emit("alert", "solar flare");

console.log(`Alert listeners: ${station.listenerCount("alert")}`);
=== solution
import { EventEmitter } from "node:events";

const station = new EventEmitter();

station.once("docked", (ship) => {
  console.log(`First arrival: ${ship}`);
});

function logAlert(level) {
  console.log(`Alert: ${level}`);
}
station.on("alert", logAlert);

station.emit("docked", "Kestrel");
station.emit("docked", "Halley");

station.emit("alert", "low oxygen");
station.off("alert", logAlert);
station.emit("alert", "solar flare");

console.log(`Alert listeners: ${station.listenerCount("alert")}`);
=== tests
output | Only the right messages print | First arrival: Kestrel\nAlert: low oxygen\nAlert listeners: 0
code | You used once | /\.once\(\s*["']docked["']/
code | You removed the listener with off | /\.(off|removeListener)\(\s*["']alert["']\s*,\s*logAlert\s*\)/
expr | logAlert is a function | typeof logAlert === "function" && station.listenerCount("docked") === 0
