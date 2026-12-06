---
title: Dynamic Route Parameters
kind: theory_practice
---
=== theory
Dynamic segments start with a colon (`:id`, `:slug`) in your route path:

```ts
{ path: "projects/:id", component: ProjectDetailComponent }
```

You can link to dynamic routes by passing an array to `[routerLink]`:

```html
<a [routerLink]="['/projects', project.id]">{{ project.name }}</a>
```

Inside the destination component, inject `ActivatedRoute` and read the parameter from `snapshot.paramMap.get("id")`:

```ts
private route = inject(ActivatedRoute);
id = this.route.snapshot.paramMap.get("id");
```
=== task
Wire a dynamic detail route:
1. In `app/app.routes.ts`, add `{ path: "items/:id", component: ItemDetailComponent }`.
2. In `app/list.component.ts`, import `RouterLink`, loop over `items`, and link each `<li>` with `<a [routerLink]="['/items', item.id]">{{ item.name }}</a>`.
3. In `app/item-detail.component.ts`, inject `ActivatedRoute`, read `id = this.route.snapshot.paramMap.get("id")`, and render `<h1>Item #{{ id }}</h1>`.
=== hint
Use `[routerLink]="['/items', item.id]"` (note the quotes around `'/items'` inside the square-bracket binding!).
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { ListComponent } from "./list.component";
import { ItemDetailComponent } from "./item-detail.component";

export const routes: Routes = [
  { path: "", component: ListComponent },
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

==> app/list.component.ts <==
import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-list",
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Items</h1>
    <ul>
      <!-- Link each item to ['/items', item.id] -->
    </ul>
  `,
})
export class ListComponent {
  items = [
    { id: "101", name: "Compass" },
    { id: "102", name: "Lantern" },
  ];
}

==> app/item-detail.component.ts <==
import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: "app-item-detail",
  standalone: true,
  template: `<h1>Item #</h1>`,
})
export class ItemDetailComponent {}
=== solution
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { ListComponent } from "./list.component";
import { ItemDetailComponent } from "./item-detail.component";

export const routes: Routes = [
  { path: "", component: ListComponent },
  { path: "items/:id", component: ItemDetailComponent },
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

==> app/list.component.ts <==
import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-list",
  standalone: true,
  imports: [RouterLink],
  template: `
    <h1>Items</h1>
    <ul>
      @for (item of items; track item.id) {
        <li>
          <a [routerLink]="['/items', item.id]">{{ item.name }}</a>
        </li>
      }
    </ul>
  `,
})
export class ListComponent {
  items = [
    { id: "101", name: "Compass" },
    { id: "102", name: "Lantern" },
  ];
}

==> app/item-detail.component.ts <==
import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: "app-item-detail",
  standalone: true,
  template: `<h1>Item #{{ id }}</h1>`,
})
export class ItemDetailComponent {
  private route = inject(ActivatedRoute);
  id = this.route.snapshot.paramMap.get("id");
}
=== tests
expr | Home lists both item links | $$("ul li a").length === 2 && $text("li:first-child a") === "Compass"
expr | Clicking Lantern opens /items/102 and shows Item #102 | (await $click("a[href='/items/102']"), $path() === "/items/102" && $text("h1") === "Item #102")
expr | Visiting /items/101 shows Item #101 | (await $visit("/items/101"), $text("h1") === "Item #101")
