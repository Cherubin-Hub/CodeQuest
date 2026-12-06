---
title: Sharing Signal State via Services
kind: theory_practice
---
=== theory
Putting **signals** inside an `@Injectable({ providedIn: "root" })` service gives every component in your app access to the same live, reactive state — even if they aren't parent and child!

```ts
@Injectable({ providedIn: "root" })
export class CartService {
  count = signal(0);
  add() { this.count.update((n) => n + 1); }
}
```

When one component calls `cart.add()`, any other component reading `cart.count()` updates automatically.
=== task
Share `CartService` between `HeaderComponent` and `AppComponent`:
1. In `app/cart.service.ts`, add `count = signal(0)`, `addItem()` (increments `count` by 1), and `clear()` (resets `count` to 0).
2. In `app/header.component.ts`, inject `CartService` as `cart = inject(CartService)` and display `<span class="badge">Cart: {{ cart.count() }}</span>`.
3. In `app/app.component.ts`, inject `CartService` as `cart = inject(CartService)`, render `<app-header />`, and wire `.add` (`cart.addItem()`) and `.clear` (`cart.clear()`) buttons.
=== hint
Notice `HeaderComponent` doesn't need any `@Input()` at all — it reads `cart.count()` straight from the shared singleton `CartService`!
=== starter
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { HeaderComponent } from "./header.component";
import { CartService } from "./cart.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [HeaderComponent],
  template: `
    <app-header />
    <button class="add" (click)="cart.addItem()">Add to cart</button>
    <button class="clear" (click)="cart.clear()">Clear</button>
  `,
})
export class AppComponent {
  cart = inject(CartService);
}

==> app/header.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-header",
  standalone: true,
  template: `<span class="badge">Cart: 0</span>`,
})
export class HeaderComponent {}

==> app/cart.service.ts <==
import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CartService {
  count = signal(0);
  addItem() {}
  clear() {}
}
=== solution
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { HeaderComponent } from "./header.component";
import { CartService } from "./cart.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [HeaderComponent],
  template: `
    <app-header />
    <button class="add" (click)="cart.addItem()">Add to cart</button>
    <button class="clear" (click)="cart.clear()">Clear</button>
  `,
})
export class AppComponent {
  cart = inject(CartService);
}

==> app/header.component.ts <==
import { Component, inject } from "@angular/core";
import { CartService } from "./cart.service";

@Component({
  selector: "app-header",
  standalone: true,
  template: `<span class="badge">Cart: {{ cart.count() }}</span>`,
})
export class HeaderComponent {
  cart = inject(CartService);
}

==> app/cart.service.ts <==
import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CartService {
  count = signal(0);

  addItem() {
    this.count.update((n) => n + 1);
  }

  clear() {
    this.count.set(0);
  }
}
=== tests
expr | Starts at Cart: 0 in HeaderComponent | $text("app-header .badge") === "Cart: 0"
expr | Clicking Add updates HeaderComponent count | (await $click(".add"), await $click(".add"), $text("app-header .badge") === "Cart: 2")
expr | Clicking Clear resets HeaderComponent count to 0 | (await $click(".add"), await $click(".clear"), $text("app-header .badge") === "Cart: 0")
