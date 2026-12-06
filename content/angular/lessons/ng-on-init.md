---
title: Initializing with ngOnInit()
kind: theory_practice
---
=== theory
When a component uses `@Input()`, those input values are **not** set yet when the `constructor()` runs! Instead, Angular calls **`ngOnInit()`** once right after all initial `@Input()` properties have been bound:

```ts
import { Component, Input, OnInit } from "@angular/core";

@Component({
  selector: "app-welcome",
  standalone: true,
  template: `<p>{{ banner }}</p>`,
})
export class WelcomeComponent implements OnInit {
  @Input() user = "Guest";
  banner = "";

  ngOnInit() {
    this.banner = `Signed in as ${this.user}`;
  }
}
```

Use `ngOnInit()` for component initialization that depends on inputs or setup logic.
=== task
In `app/profile-banner.component.ts`:
1. Implement `OnInit` with a `ngOnInit()` method on `ProfileBannerComponent`.
2. Inside `ngOnInit()`, compute `greeting = \`Hello, \${this.username} (\${this.role})\`` using the `@Input()` values `username` and `role`.
3. Render `<p class="greeting">{{ greeting }}</p>`.
=== hint
Remember `ngOnInit()` runs after `username` and `role` receive `"Liam"` and `"Editor"` from `AppComponent`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { ProfileBannerComponent } from "./profile-banner.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ProfileBannerComponent],
  template: `<app-profile-banner username="Liam" role="Editor" />`,
})
export class AppComponent {}

==> app/profile-banner.component.ts <==
import { Component, Input, OnInit } from "@angular/core";

@Component({
  selector: "app-profile-banner",
  standalone: true,
  template: `<p class="greeting">{{ greeting }}</p>`,
})
export class ProfileBannerComponent implements OnInit {
  @Input() username = "";
  @Input() role = "";
  greeting = "";

  ngOnInit() {
    // Set this.greeting using username and role
  }
}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { ProfileBannerComponent } from "./profile-banner.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ProfileBannerComponent],
  template: `<app-profile-banner username="Liam" role="Editor" />`,
})
export class AppComponent {}

==> app/profile-banner.component.ts <==
import { Component, Input, OnInit } from "@angular/core";

@Component({
  selector: "app-profile-banner",
  standalone: true,
  template: `<p class="greeting">{{ greeting }}</p>`,
})
export class ProfileBannerComponent implements OnInit {
  @Input() username = "";
  @Input() role = "";
  greeting = "";

  ngOnInit() {
    this.greeting = `Hello, ${this.username} (${this.role})`;
  }
}
=== tests
code | Implements ngOnInit | /ngOnInit\s*\(\s*\)/
expr | Builds greeting from inputs in ngOnInit | $text("app-profile-banner .greeting") === "Hello, Liam (Editor)"
