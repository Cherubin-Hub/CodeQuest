---
title: Template-Driven Forms with ngModel
kind: theory_practice
---
=== theory
Angular offers two ways to work with forms: **Template-Driven Forms** (`FormsModule`) and **Reactive Forms** (`ReactiveFormsModule`).

With `FormsModule` in your component's `imports`, you can use `[(ngModel)]` to keep any `<input>`, `<select>`, or `<textarea>` bound two-way to a component property or signal:

```ts
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FormsModule],
  template: `
    <input [(ngModel)]="username" name="username" />
    <p>Preview: {{ username }}</p>
  `,
})
export class AppComponent {
  username = "";
}
```
=== task
In `AppComponent`:
1. Import `FormsModule` from `"@angular/forms"` and add it to `imports`.
2. Bind `<input name="city" [(ngModel)]="city" />` and `<input type="checkbox" name="express" [(ngModel)]="express" />`.
3. Render `<p class="summary">Ship to {{ city || "nowhere" }} ({{ express ? "Express" : "Standard" }})</p>`.
=== hint
Add `FormsModule` to `imports: [FormsModule]` and place `[(ngModel)]="city"` and `[(ngModel)]="express"` on the two inputs.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <input name="city" type="text" placeholder="City" />
    <label>
      <input name="express" type="checkbox" /> Express shipping
    </label>
    <p class="summary">Ship to {{ city || "nowhere" }} ({{ express ? "Express" : "Standard" }})</p>
  `,
})
export class AppComponent {
  city = "";
  express = false;
}
=== solution
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FormsModule],
  template: `
    <input name="city" type="text" [(ngModel)]="city" placeholder="City" />
    <label>
      <input name="express" type="checkbox" [(ngModel)]="express" /> Express shipping
    </label>
    <p class="summary">Ship to {{ city || "nowhere" }} ({{ express ? "Express" : "Standard" }})</p>
  `,
})
export class AppComponent {
  city = "";
  express = false;
}
=== tests
code | Imports FormsModule and uses [(ngModel)] | /FormsModule[\s\S]*\[\(ngModel\)\]/
expr | Starts at Ship to nowhere (Standard) | $text(".summary") === "Ship to nowhere (Standard)"
expr | Typing city and checking Express updates summary | (await $type("input[name=city]", "Tokyo"), await $click("input[name=express]"), $text(".summary") === "Ship to Tokyo (Express)")
