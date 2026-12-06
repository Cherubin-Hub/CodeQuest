---
title: Recap Challenge
kind: mastery
---
=== theory
Let's put `provideRouter`, `RouterOutlet`, `RouterLink`, `RouterLinkActive`, `ActivatedRoute`, `Router`, and a `**` fallback together in a **Docs Mini-Site**!
=== task
Complete the Docs site:
1. `app/app.routes.ts`: register `""` (`DocsHomeComponent`), `"guides/:slug"` (`GuideComponent`), and `"**"` (`NotFoundComponent`).
2. `app/app.component.ts`: render a `<nav>` with `<a routerLink="/" routerLinkActive="active">Overview</a>` and `<a routerLink="/guides/signals" routerLinkActive="active">Signals Guide</a>` and `<a routerLink="/guides/forms" routerLinkActive="active">Forms Guide</a>`, followed by `<router-outlet></router-outlet>`.
3. `app/guide.component.ts`: read `slug` from `ActivatedRoute` and look up the guide in `guides` (`signals` -> `"Signals Guide"`, `forms` -> `"Forms Guide"`). If found, show `<h1>{{ title }}</h1>` and `<p class="slug">Slug: {{ slug }}</p>`. If not found, navigate to `"/not-found"` in `ngOnInit()` (or show `<h1>Guide not found</h1>`) — specifically, call `this.router.navigate(["/not-found"])` when missing!
4. `app/not-found.component.ts`: render `<h1>Guide not found</h1>`.
=== hint
In `GuideComponent.ngOnInit()`, check if `!this.title`, and if so call `this.router.navigate(["/not-found"])`.
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { DocsHomeComponent } from "./docs-home.component";
import { GuideComponent } from "./guide.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet, RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav>
      <!-- Add routerLink navigation here -->
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}

==> app/docs-home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-docs-home",
  standalone: true,
  template: `<h1>Angular Docs</h1>`,
})
export class DocsHomeComponent {}

==> app/guide.component.ts <==
import { Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";

const TITLES: Record<string, string> = {
  signals: "Signals Guide",
  forms: "Forms Guide",
};

@Component({
  selector: "app-guide",
  standalone: true,
  template: `
    <h1>{{ title }}</h1>
    <p class="slug">Slug: {{ slug }}</p>
  `,
})
export class GuideComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  slug = "";
  title = "";

  ngOnInit() {}
}

==> app/not-found.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `<h1>Guide not found</h1>`,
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
import { DocsHomeComponent } from "./docs-home.component";
import { GuideComponent } from "./guide.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [
  { path: "", component: DocsHomeComponent },
  { path: "guides/:slug", component: GuideComponent },
  { path: "**", component: NotFoundComponent },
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
      <a routerLink="/" routerLinkActive="active">Overview</a>
      <a routerLink="/guides/signals" routerLinkActive="active">Signals Guide</a>
      <a routerLink="/guides/forms" routerLinkActive="active">Forms Guide</a>
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {}

==> app/docs-home.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-docs-home",
  standalone: true,
  template: `<h1>Angular Docs</h1>`,
})
export class DocsHomeComponent {}

==> app/guide.component.ts <==
import { Component, inject, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";

const TITLES: Record<string, string> = {
  signals: "Signals Guide",
  forms: "Forms Guide",
};

@Component({
  selector: "app-guide",
  standalone: true,
  template: `
    <h1>{{ title }}</h1>
    <p class="slug">Slug: {{ slug }}</p>
  `,
})
export class GuideComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  slug = "";
  title = "";

  ngOnInit() {
    this.slug = this.route.snapshot.paramMap.get("slug") || "";
    this.title = TITLES[this.slug] || "";
    if (!this.title) {
      this.router.navigate(["/not-found"]);
    }
  }
}

==> app/not-found.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `<h1>Guide not found</h1>`,
})
export class NotFoundComponent {}
=== tests
expr | Home renders Angular Docs with Overview active | $text("h1") === "Angular Docs" && $("a[href='/']")?.classList.contains("active") === true
expr | Clicking Signals Guide loads /guides/signals | (await $click("a[href='/guides/signals']"), $path() === "/guides/signals" && $text("h1") === "Signals Guide" && $text(".slug") === "Slug: signals" && $("a[href='/guides/signals']")?.classList.contains("active") === true)
expr | Unknown guide slug redirects to Guide not found | (await $visit("/guides/unknown"), $text("h1") === "Guide not found")
expr | Unknown top-level path renders Guide not found | (await $visit("/random"), $text("h1") === "Guide not found")
