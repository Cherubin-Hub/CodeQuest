## `signal()`, `computed()`, `effect()`
```ts
import { Component, signal, computed, effect } from "@angular/core";

count = signal(0);
doubled = computed(() => this.count() * 2);

constructor() {
  effect(() => {
    console.log("Count changed:", this.count());
  });
}
```
| Operation | Code |
|---|---|
| Read a signal | `this.count()` or `{{ count() }}` |
| Replace value | `this.count.set(10)` |
| Update from previous | `this.count.update((n) => n + 1)` |
