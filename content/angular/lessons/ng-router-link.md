---
title: Navigation with routerLink
kind: theory_practice
---
=== theory
Instead of regular `<a href="...">` links (which would reload the entire page), Angular provides the **`RouterLink`** and **`RouterLinkActive`** directives from `"@angular/router"`:

```html
<nav>
  <a routerLink="/" routerLinkActive="active">Home</a>
  <a routerLink="/pricing" routerLinkActive="active">Pricing</a>
</nav>
```

When you click a `routerLink`, Angular swaps the routed component inside `<router-outlet>` without losing app state, updates the browser address bar, and automatically adds the `"active"` class to the link that matches the current URL!
=== task
In `app/app.component.ts`:
1. Import `RouterOutlet`, `RouterLink`, and `RouterLinkActive` from `"@angular/router"` and add all three to `imports`.
2. In the `<nav>`, turn the two `<a>` links into Angular router links:
   - `routerLink="/"` and `routerLinkActive="active"` on `Home`
   - `routerLink="/pricing"` and `routerLinkActive="active"` on `Pricing`
=== hint
Remember to add `RouterLink` and `RouterLinkActive` to `imports: [RouterOutlet, RouterLink, RouterLinkActive]` in `AppComponent`.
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
import { PricingComponent } from "./pricing.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "pricing", component: PricingComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <nav>
      <a class="nav-home">Home</a>
      <a class="nav-pricing">Pricing</a>
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Welcome</h1>`,
})
export class HomeComponent {}

==> app/pricing.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-pricing",
  standalone: true,
  template: `<h1>Pricing Plans</h1>`,
})
export class PricingComponent {}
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
import { PricingComponent } from "./pricing.component";

export const routes: Routes = [
  { path: "", component: HomeComponent },
  { path: "pricing", component: PricingComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet, RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav>
      <a class="nav-home" routerLink="/" routerLinkActive="active">Home</a>
      <a class="nav-pricing" routerLink="/pricing" routerLinkActive="active">Pricing</a>
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}

==> app/home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-home",
  standalone: true,
  template: `<h1>Welcome</h1>`,
})
export class HomeComponent {}

==> app/pricing.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-pricing",
  standalone: true,
  template: `<h1>Pricing Plans</h1>`,
})
export class PricingComponent {}
=== tests
code | Uses routerLink and routerLinkActive | /routerLink[\s\S]*routerLinkActive/
expr | Home link starts active at / | $(".nav-home")?.classList.contains("active") === true && $(".nav-pricing")?.classList.contains("active") === false
expr | Clicking Pricing navigates to /pricing and switches active class | (await $click(".nav-pricing"), $path() === "/pricing" && $text("h1") === "Pricing Plans" && $(".nav-pricing")?.classList.contains("active") === true && $(".nav-home")?.classList.contains("active") === false)
