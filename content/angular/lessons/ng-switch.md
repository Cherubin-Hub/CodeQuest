---
title: Switch Blocks with @switch
kind: theory_practice
---
=== theory
When you're matching one expression against several exact values, `@switch` is cleaner than a long chain of `@else if` checks:

```html
@switch (role) {
  @case ("admin") {
    <span class="badge">Full Access</span>
  }
  @case ("editor") {
    <span class="badge">Can Edit</span>
  }
  @default {
    <span class="badge">View Only</span>
  }
}
```

Angular compares using strict equality (`===`) and falls back to `@default` when none of the `@case` branches match.
=== task
Finish the ticket priority badge in `AppComponent`:
1. Add `@switch (priority)` in the template:
   - `@case ("high")`: `<p class="pill high">Urgent</p>`
   - `@case ("medium")`: `<p class="pill medium">Normal</p>`
   - `@default`: `<p class="pill low">Low Priority</p>`
2. Clicking the buttons sets `priority` to `"high"`, `"medium"`, or `"low"`.
=== hint
Put `@case ("high") { ... }`, `@case ("medium") { ... }`, and `@default { ... }` inside `@switch (priority) { ... }`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="b-high" (click)="priority = 'high'">High</button>
    <button class="b-med" (click)="priority = 'medium'">Medium</button>
    <button class="b-low" (click)="priority = 'low'">Low</button>
    <!-- Add @switch (priority) here -->
  `,
})
export class AppComponent {
  priority = "medium";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button class="b-high" (click)="priority = 'high'">High</button>
    <button class="b-med" (click)="priority = 'medium'">Medium</button>
    <button class="b-low" (click)="priority = 'low'">Low</button>
    @switch (priority) {
      @case ("high") {
        <p class="pill high">Urgent</p>
      }
      @case ("medium") {
        <p class="pill medium">Normal</p>
      }
      @default {
        <p class="pill low">Low Priority</p>
      }
    }
  `,
})
export class AppComponent {
  priority = "medium";
}
=== tests
code | Uses @switch, @case, and @default | /@switch\s*\([\s\S]*@case\s*\([\s\S]*@default/
expr | Starts at Normal | $text(".pill") === "Normal"
expr | Switches to Urgent for high | (await $click(".b-high"), $text(".pill.high") === "Urgent")
expr | Falls back to Low Priority for low | (await $click(".b-low"), $text(".pill.low") === "Low Priority")
