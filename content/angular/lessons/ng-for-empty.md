---
title: Empty States and Loop Variables
kind: theory_practice
---
=== theory
`@for` comes with two handy extras:

1. **Implicit loop variables** you can alias with `let` (or use directly as `$index`, `$count`, `$first`, `$last`, `$even`, `$odd`):

```html
@for (player of players; track player; let i = $index) {
  <li>#{{ i + 1 }} {{ player }}</li>
}
```

2. An optional **`@empty` block** right after `@for` that renders automatically whenever the array is empty:

```html
@for (task of tasks; track task) {
  <li>{{ task }}</li>
} @empty {
  <li class="empty">All caught up!</li>
}
```
=== task
Complete the leaderboard list in `AppComponent`:
1. Inside `<ul>`, render `@for (player of players; track player; let i = $index)`.
2. Each `<li>` should show `#{{ i + 1 }} {{ player }}`.
3. Add an `@empty` block rendering `<li class="empty">No players yet.</li>`.
4. Wire `<button class="clear" (click)="clear()">Clear</button>` to empty `this.players = []`.
=== hint
Use `let i = $index` inside `@for (...)`, then add `@empty { <li class="empty">No players yet.</li> }` right after the `@for` closing brace.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="clear" (click)="clear()">Clear</button>
    <ul>
      <!-- @for with $index and @empty -->
    </ul>
  `,
})
export class AppComponent {
  players = ["Aria", "Bram", "Cleo"];

  clear() {
    this.players = [];
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="clear" (click)="clear()">Clear</button>
    <ul>
      @for (player of players; track player; let i = $index) {
        <li>#{{ i + 1 }} {{ player }}</li>
      } @empty {
        <li class="empty">No players yet.</li>
      }
    </ul>
  `,
})
export class AppComponent {
  players = ["Aria", "Bram", "Cleo"];

  clear() {
    this.players = [];
  }
}
=== tests
code | Uses @empty block | /@empty\s*\{/
expr | Renders numbered items starting at #1 | $$("ul li").length === 3 && $text("li:first-child") === "#1 Aria" && $text("li:last-child") === "#3 Cleo"
expr | Clearing shows the @empty message | (await $click("button.clear"), $$("ul li").length === 1 && $text("li.empty") === "No players yet.")
