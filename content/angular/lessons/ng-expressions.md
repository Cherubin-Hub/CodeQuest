---
title: Template Expressions and Methods
kind: theory_practice
---
=== theory
Templates can do more than read plain fields — they can also call **methods** defined on your component class and use ternary expressions (`cond ? a : b`):

```ts
export class AppComponent {
  items = 3;
  price = 12;

  getTotal(): number {
    return this.items * this.price;
  }
}
```

In the template:

```html
<p>Total: ${{ getTotal() }}</p>
<p>{{ items > 0 ? "In stock" : "Sold out" }}</p>
```

Keep template expressions focused on reading and formatting values (no side effects like changing properties inside `{{ }}`).
=== task
In `AppComponent`:
1. Add a `getFullName()` method that returns `this.firstName + " " + this.lastName`.
2. In the template, display `getFullName()` inside an `<h1>`.
3. In `<p class="role">`, use a ternary expression so it shows `"Admin"` when `isAdmin` is `true`, and `"Member"` otherwise.
=== hint
Write `getFullName() { return `${this.firstName} ${this.lastName}`; }` and use `{{ isAdmin ? 'Admin' : 'Member' }}` inside `<p class="role">`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1></h1>
    <p class="role"></p>
  `,
})
export class AppComponent {
  firstName = "Ada";
  lastName = "Lovelace";
  isAdmin = true;
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ getFullName() }}</h1>
    <p class="role">{{ isAdmin ? "Admin" : "Member" }}</p>
  `,
})
export class AppComponent {
  firstName = "Ada";
  lastName = "Lovelace";
  isAdmin = true;

  getFullName() {
    return `${this.firstName} ${this.lastName}`;
  }
}
=== tests
code | Calls getFullName() in the template | /\{\{\s*getFullName\(\)\s*\}\}/
expr | Displays the full name in h1 | $text("h1") === "Ada Lovelace"
expr | Displays Admin when isAdmin is true | $text(".role") === "Admin"
expr | getFullName returns first and last name | $instance().getFullName() === "Ada Lovelace"
