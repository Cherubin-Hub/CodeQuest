---
title: Your Own Emitter Class
kind: theory_practice
---
=== theory
Real Node objects such as servers and streams *are* emitters: their classes extend `EventEmitter`. You can do the same, so your objects get `on`, `once`, `emit` and friends for free, and their methods can announce what happened.

```js
import { EventEmitter } from "node:events";

export class Greenhouse extends EventEmitter {
  constructor() {
    super();
    this.trays = 0;
  }

  plant(seed) {
    this.trays += 1;
    this.emit("planted", seed, this.trays);
  }
}
```

```js
const house = new Greenhouse();
house.on("planted", (seed, trays) => console.log(`${seed} sown, trays used: ${trays}`));
house.plant("Basil");
```

```
Basil sown, trays used: 1
```

Two rules:

- Call **`super()`** first in the constructor, before you touch `this`. It sets up the emitter's listener lists.
- Inside methods, use **`this.emit(...)`**: the object emits on itself.

The class does the work and reports events; the code using it decides what to do about them.
=== task
`index.js` is finished: it listens to a library desk and calls its methods. Your job is `desk.js`. Create and export a class `LibraryDesk` that **extends `EventEmitter`**:

- The constructor calls `super()` and sets `this.onLoan = []`.
- `checkOut(title, member)` pushes `title` onto `this.onLoan`, then emits `checkout` with `title, member`.
- `returnBook(title)` removes `title` from `this.onLoan`, then emits `return` with `title`.

When it works, running the program prints:

```
Checked out: The Salt Road (to Priya)
Checked out: Moss and Stone (to Theo)
Returned: The Salt Road
Books on loan: 1
```
=== hint
`export class LibraryDesk extends EventEmitter { ... }`. To remove a title: `this.onLoan = this.onLoan.filter((t) => t !== title);`.
=== starter
==> index.js <==
import { LibraryDesk } from "./desk.js";

const desk = new LibraryDesk();

desk.on("checkout", (title, member) => console.log(`Checked out: ${title} (to ${member})`));
desk.on("return", (title) => console.log(`Returned: ${title}`));

desk.checkOut("The Salt Road", "Priya");
desk.checkOut("Moss and Stone", "Theo");
desk.returnBook("The Salt Road");

console.log(`Books on loan: ${desk.onLoan.length}`);

==> desk.js <==
import { EventEmitter } from "node:events";

// Create and export the LibraryDesk class here
=== solution
==> index.js <==
import { LibraryDesk } from "./desk.js";

const desk = new LibraryDesk();

desk.on("checkout", (title, member) => console.log(`Checked out: ${title} (to ${member})`));
desk.on("return", (title) => console.log(`Returned: ${title}`));

desk.checkOut("The Salt Road", "Priya");
desk.checkOut("Moss and Stone", "Theo");
desk.returnBook("The Salt Road");

console.log(`Books on loan: ${desk.onLoan.length}`);

==> desk.js <==
import { EventEmitter } from "node:events";

export class LibraryDesk extends EventEmitter {
  constructor() {
    super();
    this.onLoan = [];
  }

  checkOut(title, member) {
    this.onLoan.push(title);
    this.emit("checkout", title, member);
  }

  returnBook(title) {
    this.onLoan = this.onLoan.filter((t) => t !== title);
    this.emit("return", title);
  }
}
=== tests
output | The desk reports every event | Checked out: The Salt Road (to Priya)\nChecked out: Moss and Stone (to Theo)\nReturned: The Salt Road\nBooks on loan: 1
code | LibraryDesk extends EventEmitter | /class\s+LibraryDesk\s+extends\s+EventEmitter/
code | The methods use this.emit | /this\.emit\(/
expr | A new desk starts empty and can listen | (() => { const d = new ($exports("desk.js").LibraryDesk)(); return d.onLoan.length === 0 && typeof d.on === "function"; })()
