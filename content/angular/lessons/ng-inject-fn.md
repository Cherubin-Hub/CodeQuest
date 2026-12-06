---
title: Injecting Services with inject()
kind: theory_practice
---
=== theory
Instead of creating services yourself with `new MyService()`, you ask Angular's **Dependency Injection** system for the service using `inject()`:

```ts
import { Component, inject } from "@angular/core";
import { CartService } from "./cart.service";

export class AppComponent {
  private cart = inject(CartService);
  items = this.cart.items;
}
```

Why does Dependency Injection matter?
- Components share the exact same singleton instance.
- Services can inject *other* services without the component knowing.
- In tests, you can swap in a fake service cleanly.
=== task
In `app/app.component.ts`:
1. Import `inject` from `"@angular/core"` and `CalculatorService` from `"./calculator.service"`.
2. Inject `CalculatorService` into `private calc = inject(CalculatorService)`.
3. Compute `total = this.calc.withTax(100, 0.15)` and display `<p class="total">Total: {{ total }}</p>`.
=== hint
Write `private calc = inject(CalculatorService);` as a class field on `AppComponent`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<p class="total">Total: {{ total }}</p>`,
})
export class AppComponent {
  total = 0;
}

==> app/calculator.service.ts <==
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CalculatorService {
  withTax(amount: number, rate: number): number {
    return Math.round(amount * (1 + rate) * 100) / 100;
  }
}
=== solution
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { CalculatorService } from "./calculator.service";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<p class="total">Total: {{ total }}</p>`,
})
export class AppComponent {
  private calc = inject(CalculatorService);
  total = this.calc.withTax(100, 0.15);
}

==> app/calculator.service.ts <==
import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CalculatorService {
  withTax(amount: number, rate: number): number {
    return Math.round(amount * (1 + rate) * 100) / 100;
  }
}
=== tests
code | Uses inject(CalculatorService) | /inject\s*\(\s*CalculatorService\s*\)/
expr | Displays Total: 115 | $text(".total") === "Total: 115"
