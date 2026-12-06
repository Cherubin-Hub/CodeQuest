---
title: Nesting Child Components
kind: theory_practice
---
=== theory
Real Angular apps are built from small, focused components composed together.

To use one standalone component inside another:
1. Export the child component class (for example, `StatusBadgeComponent` with `selector: "app-status-badge"`).
2. Import it and add it to the parent component's **`imports`** array.
3. Place `<app-status-badge></app-status-badge>` (or `<app-status-badge />`) inside the parent's template!

```ts
@Component({
  selector: "app-root",
  standalone: true,
  imports: [StatusBadgeComponent],
  template: `<app-status-badge />`,
})
export class AppComponent {}
```
=== task
1. In `app/badge.component.ts`, finish `BadgeComponent` with `selector: "app-badge"` and `template: \`<span class="badge">Verified</span>\``.
2. In `app/app.component.ts`, import `BadgeComponent` from `"./badge.component"`, add it to `imports`, and render `<app-badge />` inside `AppComponent`'s template.
=== hint
Add `imports: [BadgeComponent]` in `@Component` of `AppComponent`, and place `<app-badge />` below the `<h1>`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <h1>Account</h1>
    <!-- Render <app-badge /> here -->
  `,
})
export class AppComponent {}

==> app/badge.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-badge",
  standalone: true,
  template: `<span class="badge"></span>`,
})
export class BadgeComponent {}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { BadgeComponent } from "./badge.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [BadgeComponent],
  template: `
    <h1>Account</h1>
    <app-badge />
  `,
})
export class AppComponent {}

==> app/badge.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-badge",
  standalone: true,
  template: `<span class="badge">Verified</span>`,
})
export class BadgeComponent {}
=== tests
code | Imports BadgeComponent in AppComponent | /imports\s*:\s*\[\s*BadgeComponent\s*\]/
expr | Renders the child component tag | $("app-badge") !== null
expr | Displays Verified inside the child badge | $text("app-badge .badge") === "Verified"
