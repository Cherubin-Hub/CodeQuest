---
title: EventEmitter Basics
kind: theory_practice
---
=== theory
Much of Node is built around **events**: something happens, and any code that cares gets told. Servers emit `request`, streams emit `data`, the process emits `exit`. They all use the same tool: `EventEmitter` from `node:events`.

An emitter keeps a list of **listeners** for each event name:

- `emitter.on(name, fn)` adds a listener
- `emitter.emit(name, ...args)` calls every listener for that name, in the order they were added, passing along the extra arguments

```js
import { EventEmitter } from "node:events";

const museum = new EventEmitter();

museum.on("visitor", (name, ticket) => {
  console.log(`Welcome, ${name}! (${ticket} ticket)`);
});

museum.emit("visitor", "Rosa", "family");
museum.emit("visitor", "Dev", "student");
```

```
Welcome, Rosa! (family ticket)
Welcome, Dev! (student ticket)
```

`emit` runs the listeners **right away**, synchronously, before the next line of your code. The code that emits doesn't need to know who is listening, which keeps the parts of a program loosely connected.
=== task
In `index.js`, create an emitter called `shelter` and give it **two** listeners for the `adopted` event. Both receive `(petName, family)`:

1. The first prints `<petName> went home with the <family> family`.
2. The second adds 1 to the existing `adoptions` variable.

Then emit `adopted` twice: first with `"Biscuit", "Okafor"`, then with `"Juniper", "Lindqvist"`. Finally print `Adoptions today: <adoptions>`.

Expected output:

```
Biscuit went home with the Okafor family
Juniper went home with the Lindqvist family
Adoptions today: 2
```
=== hint
`shelter.on("adopted", (petName, family) => { ... });` twice, then `shelter.emit("adopted", "Biscuit", "Okafor");`.
=== starter
import { EventEmitter } from "node:events";

let adoptions = 0;

// Create the shelter emitter, add two "adopted" listeners and emit twice

console.log(`Adoptions today: ${adoptions}`);
=== solution
import { EventEmitter } from "node:events";

let adoptions = 0;

const shelter = new EventEmitter();

shelter.on("adopted", (petName, family) => {
  console.log(`${petName} went home with the ${family} family`);
});

shelter.on("adopted", () => {
  adoptions += 1;
});

shelter.emit("adopted", "Biscuit", "Okafor");
shelter.emit("adopted", "Juniper", "Lindqvist");

console.log(`Adoptions today: ${adoptions}`);
=== tests
output | The adoptions are announced and counted | Biscuit went home with the Okafor family\nJuniper went home with the Lindqvist family\nAdoptions today: 2
expr | shelter has two adopted listeners | typeof shelter !== "undefined" && typeof shelter.emit === "function" && shelter.listenerCount("adopted") === 2
expr | adoptions is 2 | adoptions === 2
code | You emitted the event | /\.emit\(\s*["']adopted["']/
