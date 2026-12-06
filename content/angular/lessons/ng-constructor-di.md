---
title: Constructor Dependency Injection
kind: theory_practice
---
=== theory
Alongside `inject()`, you'll often see the classic **constructor injection** pattern in Angular codebases:

```ts
export class AppComponent {
  greeting: string;

  constructor(private userService: UserService) {
    this.greeting = this.userService.greet();
  }
}
```

Adding `private` or `public` before a constructor parameter in TypeScript automatically creates that property on `this` and lets Angular's DI system supply the matching service instance.
=== task
Use constructor injection in `AppComponent`:
1. In `app/app.component.ts`, inject `UserService` through the `constructor(private userService: UserService)`.
2. Store `currentUser = this.userService.getCurrentUser()` and render `<h1>{{ currentUser.name }}</h1>` and `<p class="plan">{{ currentUser.plan }}</p>`.
=== hint
Inside `constructor(private userService: UserService)`, assign `this.currentUser = this.userService.getCurrentUser();`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { UserService } from "./user.service";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ currentUser.name }}</h1>
    <p class="plan">{{ currentUser.plan }}</p>
  `,
})
export class AppComponent {
  currentUser = { name: "", plan: "" };
}

==> app/user.service.ts <==
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class UserService {
  getCurrentUser() {
    return { name: "Elena Vance", plan: "Pro" };
  }
}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { UserService } from "./user.service";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ currentUser.name }}</h1>
    <p class="plan">{{ currentUser.plan }}</p>
  `,
})
export class AppComponent {
  currentUser: { name: string; plan: string };

  constructor(private userService: UserService) {
    this.currentUser = this.userService.getCurrentUser();
  }
}

==> app/user.service.ts <==
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class UserService {
  getCurrentUser() {
    return { name: "Elena Vance", plan: "Pro" };
  }
}
=== tests
code | Uses constructor injection | /constructor\s*\([^)]*UserService/
expr | Displays user name and plan from UserService | $text("h1") === "Elena Vance" && $text(".plan") === "Pro"
