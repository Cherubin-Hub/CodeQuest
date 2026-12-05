---
title: Recap: Events
kind: mastery
---
=== theory
You now speak Node's event language:

- `new EventEmitter()`, `on(name, fn)` and `emit(name, ...args)` connect code that reacts to code that announces.
- `once` listens a single time, `off` removes a named listener, `listenerCount` counts them.
- `class X extends EventEmitter` with `super()` and `this.emit(...)` turns your own objects into emitters.
- Always listen for `error`, or one bad moment crashes the whole program.

Let's combine them at a board-game café.
=== task
In `index.js`, write a class `GameTable` that **extends `EventEmitter`**:

- `constructor(seats)` calls `super()`, stores `this.seats = seats` and `this.players = []`.
- `join(name)`:
  - If the table is already full, emit `error` with `new Error("Table is full, sorry <name>")` and stop.
  - Otherwise push `name` onto `this.players`, emit `join` with `name, this.players.length`, and if the table is now full, emit `full`.

Then create `const table = new GameTable(3)` and add listeners:

- `on("join")` prints `<name> sat down (<count>/3)`
- **`once("full")`** prints `Table full, let's play!`
- `on("error")` prints `Error: <err.message>`

Finally call `table.join` for `Ada`, `Bo`, `Cy` and `Dee`. Expected output:

```
Ada sat down (1/3)
Bo sat down (2/3)
Cy sat down (3/3)
Table full, let's play!
Error: Table is full, sorry Dee
```
=== hint
Check `this.players.length === this.seats` at the start of `join` for the error, and again after pushing for `full`.
=== starter
import { EventEmitter } from "node:events";

// Write the GameTable class here

// Create the table, add the listeners and seat four players
=== solution
import { EventEmitter } from "node:events";

class GameTable extends EventEmitter {
  constructor(seats) {
    super();
    this.seats = seats;
    this.players = [];
  }

  join(name) {
    if (this.players.length === this.seats) {
      this.emit("error", new Error(`Table is full, sorry ${name}`));
      return;
    }
    this.players.push(name);
    this.emit("join", name, this.players.length);
    if (this.players.length === this.seats) {
      this.emit("full");
    }
  }
}

const table = new GameTable(3);

table.on("join", (name, count) => console.log(`${name} sat down (${count}/3)`));
table.once("full", () => console.log("Table full, let's play!"));
table.on("error", (err) => console.log(`Error: ${err.message}`));

for (const name of ["Ada", "Bo", "Cy", "Dee"]) {
  table.join(name);
}
=== tests
output | The café table fills up | Ada sat down (1/3)\nBo sat down (2/3)\nCy sat down (3/3)\nTable full, let's play!\nError: Table is full, sorry Dee
code | GameTable extends EventEmitter | /class\s+GameTable\s+extends\s+EventEmitter/
code | You used once for the full event | /\.once\(\s*["']full["']/
expr | Three players are seated and the once listener is gone | table.players.length === 3 && table.listenerCount("full") === 0
expr | table has an error listener | table.listenerCount("error") === 1
