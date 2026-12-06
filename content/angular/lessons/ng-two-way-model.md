---
title: Two-Way Binding with model()
kind: theory_practice
---
=== theory
Sometimes a child component needs to both **read** a value from its parent and **write** changes back — like a stepper or slider.

Angular's **`model()`** creates a two-way bindable signal:

```ts
import { Component, model } from "@angular/core";

@Component({
  selector: "app-stepper",
  standalone: true,
  template: `
    <button (click)="count.update(n => n + 1)">+</button>
    <span>{{ count() }}</span>
  `,
})
export class StepperComponent {
  count = model(0);
}
```

In the parent, use **"banana-in-a-box"** syntax `[(count)]="guests"` to keep parent and child synchronized automatically!
=== task
Build a ticket quantity stepper with `model()`:
1. In `app/stepper.component.ts`, import `model` from `"@angular/core"` and declare `value = model(1)`.
2. Add `-` (`.dec`, decreases `value` down to a minimum of `1`) and `+` (`.inc`, increases `value` by 1) buttons, plus `<span class="num">{{ value() }}</span>`.
3. In `app/app.component.ts`, bind `<app-stepper [(value)]="tickets" />` to `tickets = signal(2)` and show `<p class="total">Total: {{ tickets() * 15 }} USD</p>`.
=== hint
Inside `StepperComponent`, write `this.value.update((n) => Math.max(1, n - 1))` for decrement and `this.value.update((n) => n + 1)` for increment.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { StepperComponent } from "./stepper.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StepperComponent],
  template: `
    <app-stepper />
    <p class="total">Total: {{ tickets() * 15 }} USD</p>
  `,
})
export class AppComponent {
  tickets = signal(2);
}

==> app/stepper.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-stepper",
  standalone: true,
  template: `
    <button class="dec">-</button>
    <span class="num"></span>
    <button class="inc">+</button>
  `,
})
export class StepperComponent {}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { StepperComponent } from "./stepper.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StepperComponent],
  template: `
    <app-stepper [(value)]="tickets" />
    <p class="total">Total: {{ tickets() * 15 }} USD</p>
  `,
})
export class AppComponent {
  tickets = signal(2);
}

==> app/stepper.component.ts <==
import { Component, model } from "@angular/core";

@Component({
  selector: "app-stepper",
  standalone: true,
  template: `
    <button class="dec" (click)="dec()">-</button>
    <span class="num">{{ value() }}</span>
    <button class="inc" (click)="inc()">+</button>
  `,
})
export class StepperComponent {
  value = model(1);

  dec() {
    this.value.update((n) => Math.max(1, n - 1));
  }

  inc() {
    this.value.update((n) => n + 1);
  }
}
=== tests
code | Uses model() in StepperComponent | /model\s*\(/
code | Uses two-way [(value)] binding | /\[\(value\)\]/
expr | Starts synced at 2 and Total: 30 USD | $text("app-stepper .num") === "2" && $text(".total") === "Total: 30 USD"
expr | Incrementing updates both child and parent total | (await $click(".inc"), $text("app-stepper .num") === "3" && $text(".total") === "Total: 45 USD")
expr | Decrementing never goes below 1 | (await $click(".dec"), await $click(".dec"), await $click(".dec"), $text("app-stepper .num") === "1" && $text(".total") === "Total: 15 USD")
