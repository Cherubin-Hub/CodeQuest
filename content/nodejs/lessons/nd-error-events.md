---
title: The error Event
kind: theory_practice
---
=== theory
One event name is special: **`error`**. Emitters use it to report problems, and Node treats it differently from every other event.

If you emit `error` and **nobody is listening**, Node throws the error and your program crashes:

```js
import { EventEmitter } from "node:events";

const kiln = new EventEmitter();
kiln.emit("error", new Error("Kiln too hot"));
console.log("Never printed");
```

```
Error: Kiln too hot
```

With a listener, the error is just another event and the program keeps going:

```js
kiln.on("error", (err) => {
  console.log(`Kiln warning: ${err.message}`);
});
kiln.emit("error", new Error("Kiln too hot"));
console.log("Still running");
```

```
Kiln warning: Kiln too hot
Still running
```

Good habits:

- Always emit a real `Error` object, so the listener gets a `message` (and a stack trace for debugging).
- Add an `error` listener to any emitter that might fail, such as servers, file streams or your own classes. Forgetting it is one of the most common reasons a Node program suddenly stops.
=== task
The coffee roaster in `index.js` emits `error` when a batch is too heavy, but nothing listens for it, so the program crashes on batch `B2`. Fix it:

1. Add an **`error` listener** to `roaster` that prints `Roaster problem: <err.message>` and adds 1 to `problems`.
2. Leave the class and the loop as they are.

Expected output:

```
Roasted batch A1
Roaster problem: Batch B2 is too heavy (7 kg)
Roasted batch C3
Problems: 1
```
=== hint
`roaster.on("error", (err) => { ... });` must be added **before** the loop starts roasting.
=== starter
import { EventEmitter } from "node:events";

class Roaster extends EventEmitter {
  roast(batch) {
    if (batch.kg > 5) {
      this.emit("error", new Error(`Batch ${batch.id} is too heavy (${batch.kg} kg)`));
      return;
    }
    this.emit("roasted", batch.id);
  }
}

const roaster = new Roaster();
let problems = 0;

roaster.on("roasted", (id) => console.log(`Roasted batch ${id}`));
// Add the error listener here

const batches = [
  { id: "A1", kg: 4 },
  { id: "B2", kg: 7 },
  { id: "C3", kg: 3 },
];
for (const batch of batches) {
  roaster.roast(batch);
}

console.log(`Problems: ${problems}`);
=== solution
import { EventEmitter } from "node:events";

class Roaster extends EventEmitter {
  roast(batch) {
    if (batch.kg > 5) {
      this.emit("error", new Error(`Batch ${batch.id} is too heavy (${batch.kg} kg)`));
      return;
    }
    this.emit("roasted", batch.id);
  }
}

const roaster = new Roaster();
let problems = 0;

roaster.on("roasted", (id) => console.log(`Roasted batch ${id}`));
roaster.on("error", (err) => {
  console.log(`Roaster problem: ${err.message}`);
  problems += 1;
});

const batches = [
  { id: "A1", kg: 4 },
  { id: "B2", kg: 7 },
  { id: "C3", kg: 3 },
];
for (const batch of batches) {
  roaster.roast(batch);
}

console.log(`Problems: ${problems}`);
=== tests
output | Every batch is handled without crashing | Roasted batch A1\nRoaster problem: Batch B2 is too heavy (7 kg)\nRoasted batch C3\nProblems: 1
exitcode | The program ends normally (exit code 0) | 0
expr | roaster has one error listener | roaster.listenerCount("error") === 1
expr | problems counted 1 | problems === 1
