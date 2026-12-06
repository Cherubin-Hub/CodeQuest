---
title: Setting Up Routes
kind: theory_practice
---
=== theory
Single-page apps feel like multi-page websites thanks to **Angular Router**.

You define a list of routes mapping URL `path` strings to standalone components:

```ts
// app/app.routes.ts
import { Routes } from "@angular/router";
import { HomeComponent } from "./home.component";
import { AboutComponent } from "./about.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "about", component: AboutComponent },
];
```

Then wire them in `main.ts` with `provideRouter(routes)` and place `<router-outlet></router-outlet>` in `AppComponent` (remember to add `RouterOutlet` to `imports`!): wherever `<router-outlet>` sits, Angular swaps in the active route's component.
=== task
1. In `app/app.routes.ts`, define `routes` with two entries:
   - `{ path: "", component: HomeComponent }`
   - `{ path: "about", component: AboutComponent }`
2. In `app/app.component.ts`, import `RouterOutlet` from `"@angular/router"`, add it to `imports`, and place `<router-outlet></router-outlet>` below the `<header>`.
3. In `main.ts`, pass `{ providers: [provideRouter(routes)] }` to `bootstrapApplication(AppComponent, ...)`.
=== hint
Import `provideRouter` from `"@angular/router"` and `routes` from `"./app/app.routes"` in `main.ts`.
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";

bootstrapApplication(AppComponent);

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { HomeComponent } from "./home.component";
import { AboutComponent } from "./about.component";

export const routes: Routes = [];

==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <header><strong>DevSite</strong></header>
    <!-- Add <router-outlet></router-outlet> here -->
  `,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Home Page</h1>`,
})
export class HomeComponent {}

==> app/about.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-about",
  standalone: true,
  template: `<h1>About Page</h1>`,
})
export class AboutComponent {}
=== solution
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes)],
});

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { HomeComponent } from "./home.component";
import { AboutComponent } from "./about.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "about", component: AboutComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <header><strong>DevSite</strong></header>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Home Page</h1>`,
})
export class HomeComponent {}

==> app/about.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-about",
  standalone: true,
  template: `<h1>About Page</h1>`,
})
export class AboutComponent {}
=== tests
code | Uses provideRouter(routes) | /provideRouter\s*\(\s*routes\s*\)/
code | Uses <router-outlet> | /<router-outlet>/
expr | Renders Home Page at / | $path() === "/" && $text("h1") === "Home Page"
expr | Visiting /about renders About Page | (await $visit("/about"), $path() === "/about" && $text("h1") === "About Page")
