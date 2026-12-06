---
title: Click Events
kind: theory_practice
---
=== theory
To react to user actions like clicks, Angular uses parentheses `( )` around the event name:

```html
<button (click)="addPoint()">Score +1</button>
<p>Points: {{ points }}</p>
```

When the user clicks the button, Angular calls `addPoint()` on your component class and automatically updates the template with any changed properties:

```ts
export class AppComponent {
  points = 0;

  addPoint() {
    this.points += 1;
  }
}
```

Remember the rule of thumb:
- `[ ]` sends data **into** an element (property binding)
- `( )` listens for events **out of** an element (event binding)
=== task
Build a simple click counter in `AppComponent`:
1. Add a `count = 0` property.
2. Add an `increment()` method that increases `this.count` by 1, and a `reset()` method that sets `this.count` back to `0`.
3. In the template, display `<p class="count">Count: {{ count }}</p>`, `<button class="inc" (click)="increment()">+1</button>`, and `<button class="reset" (click)="reset()">Reset</button>`.
=== hint
Bind `(click)="increment()"` on the `+1` button and `(click)="reset()"` on the `Reset` button.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="count">Count: {{ count }}</p>
    <button class="inc">+1</button>
    <button class="reset">Reset</button>
  `,
})
export class AppComponent {
  count = 0;
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="count">Count: {{ count }}</p>
    <button class="inc" (click)="increment()">+1</button>
    <button class="reset" (click)="reset()">Reset</button>
  `,
})
export class AppComponent {
  count = 0;

  increment() {
    this.count += 1;
  }

  reset() {
    this.count = 0;
  }
}
=== tests
expr | Starts at Count: 0 | $text(".count") === "Count: 0"
expr | Clicking +1 increments the count | (await $click(".inc"), await $click(".inc"), $text(".count") === "Count: 2")
expr | Clicking Reset returns count to 0 | (await $click(".inc"), await $click(".reset"), $text(".count") === "Count: 0")
code | Uses (click) event binding | /\(click\)\s*=\s*["']increment\(\)["']/
