## Create, listen, emit
```js
import { EventEmitter } from "node:events";

const shop = new EventEmitter();
shop.on("sale", (item, price) => console.log(item, price));
shop.emit("sale", "Fern", 12);
```
`emit` calls every listener right away, in the order they were added.

## Listener tools
| Method | Does |
|---|---|
| `on(name, fn)` | Listen every time |
| `once(name, fn)` | Listen one time only |
| `off(name, fn)` | Remove a listener (same function) |
| `listenerCount(name)` | How many listeners |

```js
function log(msg) { console.log(msg); }
shop.on("note", log);
shop.off("note", log);
```

## Your own emitter
```js
class Oven extends EventEmitter {
  constructor() {
    super();
    this.loaves = 0;
  }

  bake() {
    this.loaves += 1;
    this.emit("baked", this.loaves);
  }
}
```
Call `super()` before using `this`.

## The error event
```js
oven.on("error", (err) => console.log(err.message));
oven.emit("error", new Error("Too hot"));
```
| `error` listener? | Result |
|---|---|
| Yes | Listener runs, program continues |
| No | Error is thrown, program crashes |
