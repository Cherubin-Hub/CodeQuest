---
title: Side Effects with effect()
kind: theory_practice
---
=== theory
While `computed()` derives new values, **`effect()`** runs a side effect — like logging, saving to `localStorage`, or syncing with a non-Angular API — whenever the signals it reads change:

```ts
import { Component, signal, effect } from "@angular/core";

export class AppComponent {
  theme = signal("light");

  constructor() {
    effect(() => {
      console.log("Theme is now:", this.theme());
    });
  }
}
```

Because `effect()` uses Angular's injection context, create it inside the `constructor()` (or as a class field initializer). It runs once right away and then again whenever any signal read inside it updates.
=== task
In `AppComponent`:
1. Import `effect` from `"@angular/core"`.
2. Keep `step = signal(1)` and add an `effect()` inside `constructor()` that logs `"Step: " + this.step()` with `console.log(...)`.
3. Wire `<button (click)="next()">Next step</button>` to increment `step` by 1.
=== hint
Inside `constructor()`, write `effect(() => { console.log("Step: " + this.step()); });`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="step">Step {{ step() }}</p>
    <button (click)="next()">Next step</button>
  `,
})
export class AppComponent {
  step = signal(1);

  constructor() {
    // Register effect() here
  }

  next() {
    this.step.update((s) => s + 1);
  }
}
=== solution
import { Component, signal, effect } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="step">Step {{ step() }}</p>
    <button (click)="next()">Next step</button>
  `,
})
export class AppComponent {
  step = signal(1);

  constructor() {
    effect(() => {
      console.log("Step: " + this.step());
    });
  }

  next() {
    this.step.update((s) => s + 1);
  }
}
=== tests
code | Uses effect() | /effect\s*\(/
output | Logs initial Step: 1 | Step: 1
expr | Clicking Next step updates step and logs Step: 2 | (await $click("button"), $text(".step") === "Step 2" && $logs().includes("Step: 2"))
