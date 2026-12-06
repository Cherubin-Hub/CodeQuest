---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's put standalone child components, `@Input` / `input()`, and `<ng-content>` together to build a reusable **Alert Box**!
=== task
Build `AlertComponent` in `app/alert.component.ts` and render two alerts in `app/app.component.ts`:
1. In `AlertComponent` (`selector: "app-alert"`):
   - Accept `type = input<"info" | "warning">("info")` and `title = input.required<string>()`.
   - Render `<div class="alert" [class.warning]="type() === 'warning'">` containing `<h4>{{ title() }}</h4>` and `<div class="msg"><ng-content></ng-content></div>`.
2. In `AppComponent`:
   - Import `AlertComponent`.
   - Render `<app-alert title="Heads up" type="warning"><p>Save before leaving.</p></app-alert>`
   - Render `<app-alert title="Tip"><p>Press Ctrl+Enter to run.</p></app-alert>`
=== hint
Because `type` defaults to `"info"`, the second `<app-alert>` automatically gets `type() === "info"` without needing a `type` attribute!
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <!-- Render two <app-alert> components here -->
  `,
})
export class AppComponent {}

==> app/alert.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-alert",
  standalone: true,
  template: `
    <div class="alert"></div>
  `,
})
export class AlertComponent {}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { AlertComponent } from "./alert.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [AlertComponent],
  template: `
    <app-alert title="Heads up" type="warning">
      <p>Save before leaving.</p>
    </app-alert>
    <app-alert title="Tip">
      <p>Press Ctrl+Enter to run.</p>
    </app-alert>
  `,
})
export class AppComponent {}

==> app/alert.component.ts <==
import { Component, input } from "@angular/core";

@Component({
  selector: "app-alert",
  standalone: true,
  template: `
    <div class="alert" [class.warning]="type() === 'warning'">
      <h4>{{ title() }}</h4>
      <div class="msg"><ng-content></ng-content></div>
    </div>
  `,
})
export class AlertComponent {
  type = input<"info" | "warning">("info");
  title = input.required<string>();
}
=== tests
expr | Renders two alerts | $$("app-alert").length === 2
expr | First alert has warning class, title, and projected message | $("app-alert:first-child .alert")?.classList.contains("warning") === true && $text("app-alert:first-child h4") === "Heads up" && $text("app-alert:first-child .msg p") === "Save before leaving."
expr | Second alert defaults to non-warning and renders projected tip | $("app-alert:last-child .alert")?.classList.contains("warning") === false && $text("app-alert:last-child h4") === "Tip" && $text("app-alert:last-child .msg p") === "Press Ctrl+Enter to run."
