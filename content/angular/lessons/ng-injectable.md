---
title: Creating a Service with @Injectable
kind: theory_practice
---
=== theory
Components should stay focused on the screen. Reusable data fetching, business rules, and shared state belong in a **service**.

A service is a TypeScript class marked with `@Injectable({ providedIn: "root" })`:

```ts
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class GreetingService {
  getMessage(name: string): string {
    return `Welcome, ${name}!`;
  }
}
```

`providedIn: "root"` registers the service with Angular's root injector so Angular creates one shared instance and provides it anywhere you ask for it.
=== task
1. In `app/quotes.service.ts`, create and export `QuotesService` decorated with `@Injectable({ providedIn: "root" })`.
2. Add a `quotes` array (`["Stay curious.", "Ship small steps.", "Keep learning."]`) and a `getAll()` method returning `this.quotes`.
3. In `app/app.component.ts`, inject `QuotesService` with `inject(QuotesService)` and display all quotes in `<ul>` with `@for`.
=== hint
Import `Injectable` from `"@angular/core"` in `quotes.service.ts`, and `inject` from `"@angular/core"` in `app.component.ts`.
=== starter
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { QuotesService } from "./quotes.service";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Quotes</h1>
    <ul>
      @for (q of quotes; track q) {
        <li>{{ q }}</li>
      }
    </ul>
  `,
})
export class AppComponent {
  private quotesService = inject(QuotesService);
  quotes = this.quotesService.getAll();
}

==> app/quotes.service.ts <==
import { Injectable } from "@angular/core";

// Export QuotesService here
export class QuotesService {}
=== solution
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { QuotesService } from "./quotes.service";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Quotes</h1>
    <ul>
      @for (q of quotes; track q) {
        <li>{{ q }}</li>
      }
    </ul>
  `,
})
export class AppComponent {
  private quotesService = inject(QuotesService);
  quotes = this.quotesService.getAll();
}

==> app/quotes.service.ts <==
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class QuotesService {
  quotes = ["Stay curious.", "Ship small steps.", "Keep learning."];

  getAll() {
    return this.quotes;
  }
}
=== tests
code | Uses @Injectable({ providedIn: "root" }) | /@Injectable\s*\(\s*\{\s*providedIn\s*:\s*["']root["']/
expr | Renders all 3 quotes from the service | $$("ul li").length === 3 && $text("li:first-child") === "Stay curious." && $text("li:last-child") === "Keep learning."
