---
title: The Event Loop
kind: theory_practice
---
=== theory
Node runs your program on a single thread. It never sits and waits: slow jobs (timers, files, network) are handed off, and their callbacks are queued for later. The **event loop** picks those callbacks up once your top-level code has finished.

The order is always the same:

1. All synchronous code, top to bottom
2. `process.nextTick()` callbacks
3. Promise callbacks (`.then`)
4. `setImmediate()` callbacks
5. Timers (`setTimeout`), earliest due first

```js
setTimeout(() => console.log("Timer: kettle boiled"), 500);
setImmediate(() => console.log("Immediate: mugs out"));
process.nextTick(() => console.log("Tick: lid on"));
console.log("Sync: filling the kettle");
```

```
Sync: filling the kettle
Tick: lid on
Immediate: mugs out
Timer: kettle boiled
```

Source order doesn't decide who goes first; the queue does. CodeQuest runs timers on a simulated clock, so a 5-second timer finishes instantly but still lands in exactly the spot real Node would give it.
=== task
The bakery program in `index.js` already has a 3000 ms timer and a synchronous `console.log`. **Without moving those lines**, add three callbacks where the comment is:

- `process.nextTick` that prints `Tick: count the till`
- `setImmediate` that prints `Immediate: stack the trays`
- `setTimeout` with a delay of `1000` that prints `Timer: croissants done`

The program should then print:

```
Bakery opens
Tick: count the till
Immediate: stack the trays
Timer: croissants done
Timer: sourdough done
```
=== hint
Each one takes a callback: `process.nextTick(() => console.log("..."))`. The 1000 ms timer fires before the 3000 ms one.
=== starter
setTimeout(() => console.log("Timer: sourdough done"), 3000);

// Add your nextTick, setImmediate and setTimeout callbacks here

console.log("Bakery opens");
=== solution
setTimeout(() => console.log("Timer: sourdough done"), 3000);

process.nextTick(() => console.log("Tick: count the till"));
setImmediate(() => console.log("Immediate: stack the trays"));
setTimeout(() => console.log("Timer: croissants done"), 1000);

console.log("Bakery opens");
=== tests
output | Everything prints in event-loop order | Bakery opens\nTick: count the till\nImmediate: stack the trays\nTimer: croissants done\nTimer: sourdough done
code | You used process.nextTick | /process\.nextTick\(/
code | You used setImmediate | /setImmediate\(/
code | You added a 1000 ms timer | /setTimeout\([\s\S]*1000\s*\)/
