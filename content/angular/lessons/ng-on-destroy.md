---
title: Cleaning Up with ngOnDestroy()
kind: theory_practice
---
=== theory
Whenever an `@if` block hides a component (or the user navigates away from a route), Angular destroys that component instance. Right before removing it, Angular calls **`ngOnDestroy()`**:

```ts
export class TickerComponent implements OnInit, OnDestroy {
  private timerId?: number;

  ngOnInit() {
    this.timerId = window.setInterval(() => console.log("tick"), 1000);
  }

  ngOnDestroy() {
    clearInterval(this.timerId);
    console.log("Cleaned up!");
  }
}
```

Cleaning up intervals, event listeners, or subscriptions in `ngOnDestroy()` prevents memory leaks.
=== task
1. In `app/live-panel.component.ts`, implement `OnInit` and `OnDestroy`:
   - In `ngOnInit()`, log `"Panel mounted"`.
   - In `ngOnDestroy()`, log `"Panel destroyed"`.
2. In `app/app.component.ts`, use `show = signal(true)`, `@if (show()) { <app-live-panel /> }`, and a `<button (click)="show.set(!show())">Toggle</button>`.
=== hint
Put `console.log("Panel mounted")` inside `ngOnInit()` and `console.log("Panel destroyed")` inside `ngOnDestroy()`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { LivePanelComponent } from "./live-panel.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [LivePanelComponent],
  template: `
    <button (click)="show.set(!show())">Toggle</button>
    @if (show()) {
      <app-live-panel />
    }
  `,
})
export class AppComponent {
  show = signal(true);
}

==> app/live-panel.component.ts <==
import { Component, OnInit, OnDestroy } from "@angular/core";

@Component({
  selector: "app-live-panel",
  standalone: true,
  template: `<p class="panel">Live connection active</p>`,
})
export class LivePanelComponent implements OnInit, OnDestroy {
  ngOnInit() {}
  ngOnDestroy() {}
}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { LivePanelComponent } from "./live-panel.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [LivePanelComponent],
  template: `
    <button (click)="show.set(!show())">Toggle</button>
    @if (show()) {
      <app-live-panel />
    }
  `,
})
export class AppComponent {
  show = signal(true);
}

==> app/live-panel.component.ts <==
import { Component, OnInit, OnDestroy } from "@angular/core";

@Component({
  selector: "app-live-panel",
  standalone: true,
  template: `<p class="panel">Live connection active</p>`,
})
export class LivePanelComponent implements OnInit, OnDestroy {
  ngOnInit() {
    console.log("Panel mounted");
  }

  ngOnDestroy() {
    console.log("Panel destroyed");
  }
}
=== tests
output | Logs Panel mounted initially | Panel mounted
expr | Hiding the panel triggers ngOnDestroy | (await $click("button"), $(".panel") === null && $logs().includes("Panel destroyed"))
code | Implements ngOnDestroy | /ngOnDestroy\s*\(\s*\)/
