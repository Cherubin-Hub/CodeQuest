---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's combine built-in pipes and a custom pipe in a **Store Receipt** view!
=== task
1. In `app/tag.pipe.ts`, create `TagPipe` (`@Pipe({ name: "tag", standalone: true })`) whose `transform(value: string)` returns `[${value.toUpperCase()}]`.
2. In `app/app.component.ts`, import `CommonModule` and `TagPipe`.
3. Render:
   - `<h1>{{ storeName | uppercase }}</h1>`
   - `<p class="date">{{ orderDate | date:'mediumDate' }}</p>`
   - Loop over `items` with `@for (item of items; track item.name)` and render `<li><span class="cat">{{ item.category | tag }}</span> {{ item.name }} — {{ item.price | currency:'USD' }}</li>`
   - `<p class="total">Total: {{ total() | currency:'USD' }}</p>`
=== hint
Compute `total()` by summing `item.price` across `this.items`, then pipe `total() | currency:'USD'`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <h1>{{ storeName }}</h1>
    <p class="date">{{ orderDate }}</p>
    <ul>
      <!-- Render items using tag and currency pipes -->
    </ul>
    <p class="total"></p>
  `,
})
export class AppComponent {
  storeName = "pixel depot";
  orderDate = "2026-08-12";
  items = [
    { name: "Mechanical Keycaps", category: "gear", price: 34.5 },
    { name: "USB-C Cable", category: "cable", price: 12 },
  ];

  total() {
    return this.items.reduce((sum, i) => sum + i.price, 0);
  }
}

==> app/tag.pipe.ts <==
import { Pipe, PipeTransform } from "@angular/core";

// Create TagPipe here
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TagPipe } from "./tag.pipe";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, TagPipe],
  template: `
    <h1>{{ storeName | uppercase }}</h1>
    <p class="date">{{ orderDate | date:'mediumDate' }}</p>
    <ul>
      @for (item of items; track item.name) {
        <li>
          <span class="cat">{{ item.category | tag }}</span> {{ item.name }} — {{ item.price | currency:'USD' }}
        </li>
      }
    </ul>
    <p class="total">Total: {{ total() | currency:'USD' }}</p>
  `,
})
export class AppComponent {
  storeName = "pixel depot";
  orderDate = "2026-08-12";
  items = [
    { name: "Mechanical Keycaps", category: "gear", price: 34.5 },
    { name: "USB-C Cable", category: "cable", price: 12 },
  ];

  total() {
    return this.items.reduce((sum, i) => sum + i.price, 0);
  }
}

==> app/tag.pipe.ts <==
import { Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "tag", standalone: true })
export class TagPipe implements PipeTransform {
  transform(value: string): string {
    return `[${value.toUpperCase()}]`;
  }
}
=== tests
expr | Store name and date are formatted | $text("h1") === "PIXEL DEPOT" && $text(".date") === "Aug 12, 2026"
expr | Items use custom tag pipe and currency pipe | $text("li:first-child") === "[GEAR] Mechanical Keycaps — $34.50" && $text("li:last-child") === "[CABLE] USB-C Cable — $12.00"
expr | Total displays $46.50 | $text(".total") === "Total: $46.50"
