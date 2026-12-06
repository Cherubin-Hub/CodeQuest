---
title: Derived State with computed()
kind: theory_practice
---
=== theory
Often a value depends on one or more signals — like a cart total or a filtered count. Instead of updating a second variable manually, use **`computed()`**:

```ts
import { Component, signal, computed } from "@angular/core";

export class AppComponent {
  price = signal(15);
  qty = signal(2);
  total = computed(() => this.price() * this.qty());
}
```

A `computed` signal is **read-only** and **lazy**: it tracks whichever signals you read inside its callback (`this.price()` and `this.qty()`), caches the result, and automatically recalculates whenever any of those signals change.
=== task
In `AppComponent`:
1. Import `computed` from `"@angular/core"`.
2. Add a `subtotal` computed signal equal to `this.unitPrice() * this.quantity()`.
3. Add a `shipping` computed signal equal to `this.subtotal() >= 50 ? 0 : 8`.
4. Add a `total` computed signal equal to `this.subtotal() + this.shipping()`.
5. Render `<p class="sub">Subtotal: {{ subtotal() }} USD</p>`, `<p class="ship">Shipping: {{ shipping() }} USD</p>`, and `<p class="total">Total: {{ total() }} USD</p>`.
=== hint
Each `computed(() => ...)` can even read other `computed` signals like `this.subtotal()`!
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="qty">Qty: {{ quantity() }}</p>
    <button class="add" (click)="quantity.update(n => n + 1)">Add one</button>
    <p class="sub">Subtotal:  USD</p>
    <p class="ship">Shipping:  USD</p>
    <p class="total">Total:  USD</p>
  `,
})
export class AppComponent {
  unitPrice = signal(20);
  quantity = signal(1);
}
=== solution
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="qty">Qty: {{ quantity() }}</p>
    <button class="add" (click)="quantity.update(n => n + 1)">Add one</button>
    <p class="sub">Subtotal: {{ subtotal() }} USD</p>
    <p class="ship">Shipping: {{ shipping() }} USD</p>
    <p class="total">Total: {{ total() }} USD</p>
  `,
})
export class AppComponent {
  unitPrice = signal(20);
  quantity = signal(1);
  subtotal = computed(() => this.unitPrice() * this.quantity());
  shipping = computed(() => (this.subtotal() >= 50 ? 0 : 8));
  total = computed(() => this.subtotal() + this.shipping());
}
=== tests
code | Uses computed() | /computed\s*\(/
expr | Starts at Subtotal 20 USD, Shipping 8 USD, Total 28 USD | $text(".sub") === "Subtotal: 20 USD" && $text(".ship") === "Shipping: 8 USD" && $text(".total") === "Total: 28 USD"
expr | Reaching 60 USD unlocks free shipping (0 USD) | (await $click(".add"), await $click(".add"), $text(".sub") === "Subtotal: 60 USD" && $text(".ship") === "Shipping: 0 USD" && $text(".total") === "Total: 60 USD")
