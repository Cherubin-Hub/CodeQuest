---
title: Signal Inputs with input()
kind: theory_practice
---
=== theory
Modern Angular also offers **signal inputs** using the `input()` function from `@angular/core`:

```ts
import { Component, input, computed } from "@angular/core";

@Component({
  selector: "app-meter",
  standalone: true,
  template: `<p>{{ label() }}: {{ percent() }}%</p>`,
})
export class MeterComponent {
  label = input.required<string>();
  value = input(0);
  percent = computed(() => Math.round(this.value() * 100));
}
```

Why signal inputs are great:
- They are read-only signals (`this.value()`), so they plug straight into `computed()` and `effect()`.
- `input.required<T>()` declares that the parent must provide that input, while `input(defaultVal)` provides a default.
=== task
Update `ProgressPillComponent` in `app/progress-pill.component.ts` to use signal inputs:
1. Import `input` and `computed` from `"@angular/core"`.
2. Add `label = input.required<string>()`, `done = input(0)`, and `total = input(10)`.
3. Add `percent = computed(() => Math.round((this.done() / this.total()) * 100))`.
4. Render `<span class="pill">{{ label() }} — {{ percent() }}%</span>`.
5. In `AppComponent`, render `<app-progress-pill label="Angular" [done]="completed()" [total]="10" />` and wire `<button (click)="completed.update(n => n + 1)">Complete 1</button>`.
=== hint
Remember to call signal inputs as functions in the template: `{{ label() }}` and `{{ percent() }}`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ProgressPillComponent } from "./progress-pill.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ProgressPillComponent],
  template: `
    <app-progress-pill label="Angular" [done]="completed()" [total]="10" />
    <button (click)="completed.update(n => n + 1)">Complete 1</button>
  `,
})
export class AppComponent {
  completed = signal(3);
}

==> app/progress-pill.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-progress-pill",
  standalone: true,
  template: `<span class="pill"></span>`,
})
export class ProgressPillComponent {}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ProgressPillComponent } from "./progress-pill.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ProgressPillComponent],
  template: `
    <app-progress-pill label="Angular" [done]="completed()" [total]="10" />
    <button (click)="completed.update(n => n + 1)">Complete 1</button>
  `,
})
export class AppComponent {
  completed = signal(3);
}

==> app/progress-pill.component.ts <==
import { Component, input, computed } from "@angular/core";

@Component({
  selector: "app-progress-pill",
  standalone: true,
  template: `<span class="pill">{{ label() }} — {{ percent() }}%</span>`,
})
export class ProgressPillComponent {
  label = input.required<string>();
  done = input(0);
  total = input(10);
  percent = computed(() => Math.round((this.done() / this.total()) * 100));
}
=== tests
code | Uses input.required and computed | /input\.required[\s\S]*computed\s*\(/
expr | Starts at Angular — 30% | $text("app-progress-pill .pill") === "Angular — 30%"
expr | Updates reactively when parent signal changes | (await $click("button"), $text("app-progress-pill .pill") === "Angular — 40%")
