---
title: Creating a Signal
kind: theory_practice
---
=== theory
A **signal** is Angular's reactive wrapper around a value that notifies Angular whenever that value changes.

Create a signal with `signal(...)` from `@angular/core`:

```ts
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<p>Lives: {{ lives() }}</p>`,
})
export class AppComponent {
  lives = signal(3);
}
```

To read a signal's current value, **call it like a function**: `lives()` in the template, or `this.lives()` in TypeScript! Calling `lives()` tells Angular exactly which parts of the template depend on that signal.
=== task
In `AppComponent`:
1. Import `signal` from `"@angular/core"`.
2. Create a `level` signal initialized to `1`, and a `player` signal initialized to `"Kael"`.
3. Render `<h1>{{ player() }}</h1>` and `<p class="lvl">Level {{ level() }}</p>`.
=== hint
Declare `player = signal("Kael");` and `level = signal(1);`, then read them in the template as `{{ player() }}` and `{{ level() }}`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1></h1>
    <p class="lvl"></p>
  `,
})
export class AppComponent {
  // Create player and level signals here
}
=== solution
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ player() }}</h1>
    <p class="lvl">Level {{ level() }}</p>
  `,
})
export class AppComponent {
  player = signal("Kael");
  level = signal(1);
}
=== tests
code | Uses signal() from @angular/core | /signal\s*\(/
expr | Displays player name and level | $text("h1") === "Kael" && $text(".lvl") === "Level 1"
expr | player and level are signal functions | typeof $instance().player === "function" && $instance().level() === 1
