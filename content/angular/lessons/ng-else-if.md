---
title: Multi-Branch Conditions with @else if
kind: theory_practice
---
=== theory
When a condition has three or more outcomes, chain `@else if` between `@if` and `@else`:

```html
@if (battery > 60) {
  <p class="good">Battery healthy</p>
} @else if (battery > 20) {
  <p class="warn">Battery getting low</p>
} @else {
  <p class="crit">Plug in charger!</p>
}
```

Angular evaluates each branch from top to bottom and renders only the first one that matches.
=== task
Build a download status banner in `AppComponent`:
1. Keep `progress = 0` and a `setProgress(n: number)` method.
2. Render three buttons: `0%` (`setProgress(0)`), `50%` (`setProgress(50)`), `100%` (`setProgress(100)`).
3. Use `@if`, `@else if`, and `@else`:
   - If `progress === 100`: `<p class="status">Complete!</p>`
   - Else if `progress > 0`: `<p class="status">Downloading... {{ progress }}%</p>`
   - Else: `<p class="status">Ready to start</p>`
=== hint
Check `progress === 100` first, then `@else if (progress > 0)`, then `@else`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="b0" (click)="setProgress(0)">0%</button>
    <button class="b50" (click)="setProgress(50)">50%</button>
    <button class="b100" (click)="setProgress(100)">100%</button>
    <!-- Add @if / @else if / @else here -->
  `,
})
export class AppComponent {
  progress = 0;

  setProgress(n: number) {
    this.progress = n;
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="b0" (click)="setProgress(0)">0%</button>
    <button class="b50" (click)="setProgress(50)">50%</button>
    <button class="b100" (click)="setProgress(100)">100%</button>
    @if (progress === 100) {
      <p class="status">Complete!</p>
    } @else if (progress > 0) {
      <p class="status">Downloading... {{ progress }}%</p>
    } @else {
      <p class="status">Ready to start</p>
    }
  `,
})
export class AppComponent {
  progress = 0;

  setProgress(n: number) {
    this.progress = n;
  }
}
=== tests
code | Uses @else if | /@else\s+if\s*\(/
expr | Starts at Ready to start | $text(".status") === "Ready to start"
expr | Shows percentage when progress is 50 | (await $click(".b50"), $text(".status") === "Downloading... 50%")
expr | Shows Complete! when progress is 100 | (await $click(".b100"), $text(".status") === "Complete!")
