---
title: Content Projection with ng-content
kind: theory_practice
---
=== theory
Inputs pass data values into a component, while **`<ng-content>`** lets a parent pass **HTML markup** inside a wrapper component (like a card, modal, or panel):

```ts
@Component({
  selector: "app-panel",
  standalone: true,
  template: `
    <section class="panel">
      <header><ng-content select="[panel-header]"></ng-content></header>
      <div class="body"><ng-content></ng-content></div>
    </section>
  `,
})
export class PanelComponent {}
```

Notice `select="[panel-header]"`! Any child element matching that CSS selector goes into `<header>`, and everything else goes into the default `<ng-content></ng-content>` slot.
=== task
Finish `CardComponent` in `app/card.component.ts` using multi-slot content projection:
1. Inside `<div class="card">`, put `<div class="card-head"><ng-content select="[card-title]"></ng-content></div>` followed by `<div class="card-body"><ng-content></ng-content></div>`.
2. In `app/app.component.ts`, wrap `<h2 card-title>Release Notes</h2>` and `<p>Angular signals are ready.</p>` inside `<app-card>...</app-card>`.
=== hint
The `card-title` attribute on `<h2>` matches `select="[card-title]"` in `CardComponent`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { CardComponent } from "./card.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CardComponent],
  template: `
    <app-card>
      <h2 card-title>Release Notes</h2>
      <p>Angular signals are ready.</p>
    </app-card>
  `,
})
export class AppComponent {}

==> app/card.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-card",
  standalone: true,
  template: `
    <div class="card">
      <div class="card-head"></div>
      <div class="card-body"></div>
    </div>
  `,
})
export class CardComponent {}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { CardComponent } from "./card.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CardComponent],
  template: `
    <app-card>
      <h2 card-title>Release Notes</h2>
      <p>Angular signals are ready.</p>
    </app-card>
  `,
})
export class AppComponent {}

==> app/card.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-card",
  standalone: true,
  template: `
    <div class="card">
      <div class="card-head"><ng-content select="[card-title]"></ng-content></div>
      <div class="card-body"><ng-content></ng-content></div>
    </div>
  `,
})
export class CardComponent {}
=== tests
code | Uses ng-content with select | /<ng-content\s+select=["']\[card-title\]["']/
expr | Projects title into card-head | $text(".card-head h2") === "Release Notes"
expr | Projects paragraph into card-body without duplicating title | $text(".card-body p") === "Angular signals are ready." && $(".card-body h2") === null
