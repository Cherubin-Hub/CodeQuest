---
title: Number, Percent, and Currency Pipes
kind: theory_practice
---
=== theory
Angular includes three numeric formatting pipes in `CommonModule` (and as standalone pipes `DecimalPipe`, `PercentPipe`, `CurrencyPipe`):

- `currency:'USD'` → `$49.90`
- `number:'1.1-2'` → `minIntegerDigits.minFractionDigits-maxFractionDigits` (e.g. `1234.5`)
- `percent:'1.0-1'` → multiplies by 100 and adds `%` (e.g. `0.855` → `85.5%`)

Notice how `currency` even saves you from writing `$` manually in your template!
=== task
Format the product metrics in `AppComponent`:
1. Import `CurrencyPipe`, `DecimalPipe`, and `PercentPipe` (or `CommonModule`) from `"@angular/common"` and add them to `imports`.
2. Render `<p class="price">Price: {{ price | currency:'USD' }}</p>`.
3. Render `<p class="rating">Rating: {{ rating | number:'1.1-1' }}</p>`.
4. Render `<p class="discount">Save: {{ discount | percent }}</p>`.
=== hint
Use `| currency:'USD'`, `| number:'1.1-1'`, and `| percent` in the template and include `CommonModule` (or the three pipe classes) in `imports`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <p class="price">Price: {{ price }}</p>
    <p class="rating">Rating: {{ rating }}</p>
    <p class="discount">Save: {{ discount }}</p>
  `,
})
export class AppComponent {
  price = 29.5;
  rating = 4.82;
  discount = 0.25;
}
=== solution
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule],
  template: `
    <p class="price">Price: {{ price | currency:'USD' }}</p>
    <p class="rating">Rating: {{ rating | number:'1.1-1' }}</p>
    <p class="discount">Save: {{ discount | percent }}</p>
  `,
})
export class AppComponent {
  price = 29.5;
  rating = 4.82;
  discount = 0.25;
}
=== tests
expr | Formats price as $29.50 | $text(".price") === "Price: $29.50"
expr | Formats rating as 4.8 | $text(".rating") === "Rating: 4.8"
expr | Formats discount as 25% | $text(".discount") === "Save: 25%"
code | Uses currency, number, and percent pipes | /\|\s*currency[\s\S]*\|\s*number[\s\S]*\|\s*percent/
