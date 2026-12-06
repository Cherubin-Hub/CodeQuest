---
title: Programmatic Navigation and 404 Routes
kind: theory_practice
---
=== theory
When you need to navigate after an action — like submitting a form or clicking a button — inject **`Router`** and call `router.navigate(...)`:

```ts
private router = inject(Router);

goHome() {
  this.router.navigate(["/"]);
}
```

And to catch unknown URLs, put a wildcard **`"**"`** route at the **very end** of your `routes` array:

```ts
{ path: "**", component: NotFoundComponent }
```
=== task
1. In `app/app.routes.ts`, add `{ path: "**", component: NotFoundComponent }` at the end of `routes`.
2. In `app/not-found.component.ts`, inject `Router`, render `<h1>Page not found</h1>`, and wire `<button (click)="goHome()">Back home</button>` to call `this.router.navigate(["/"])`.
=== hint
Put `{ path: "**", component: NotFoundComponent }` last in `routes` so it doesn't swallow valid paths!
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { HomeComponent } from "./home.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Home</h1>`,
})
export class HomeComponent {}

==> app/not-found.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `
    <h1>Page not found</h1>
    <button>Back home</button>
  `,
})
export class NotFoundComponent {}
=== solution
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { HomeComponent } from "./home.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "**", component: NotFoundComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Home</h1>`,
})
export class HomeComponent {}

==> app/not-found.component.ts <==
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `
    <h1>Page not found</h1>
    <button (click)="goHome()">Back home</button>
  `,
})
export class NotFoundComponent {
  private router = inject(Router);

  goHome() {
    this.router.navigate(["/"]);
  }
}
=== tests
code | Uses wildcard ** route | /path\s*:\s*["']\*\*["']/
code | Uses router.navigate | /navigate\s*\(/
expr | Unknown URL renders NotFoundComponent | (await $visit("/missing"), $text("h1") === "Page not found")
expr | Clicking Back home navigates back to / | (await $visit("/missing"), await $click("button"), $path() === "/" && $text("h1") === "Home")
