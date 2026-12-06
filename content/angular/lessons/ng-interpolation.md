---
title: Interpolation
kind: theory_practice
---
=== theory
**Interpolation** (`{{ ... }}`) lets you embed component data right inside HTML text or attributes.

Inside `{{ ... }}`, you can use class properties as well as simple expressions like math, string concatenation, or string methods:

```ts
template: `
  <h1>{{ name.toUpperCase() }}</h1>
  <p>Score: {{ points + bonus }}</p>
`
```

Angular evaluates the expression and turns the result into text. You can also place `{{ ... }}` inside plain text sentences like `<p>Welcome, {{ user }}!</p>`.
=== task
Finish the template in `AppComponent`:
1. Render `<h1>Welcome, {{ username }}!</h1>`.
2. Render `<p class="xp">Total XP: {{ baseXp + bonusXp }}</p>`.
3. Render `<p class="tag">{{ badge.toUpperCase() }}</p>`.
=== hint
Use `{{ username }}`, `{{ baseXp + bonusXp }}`, and `{{ badge.toUpperCase() }}` inside the matching elements.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Welcome, !</h1>
    <p class="xp">Total XP: </p>
    <p class="tag"></p>
  `,
})
export class AppComponent {
  username = "Nova";
  baseXp = 120;
  bonusXp = 30;
  badge = "explorer";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Welcome, {{ username }}!</h1>
    <p class="xp">Total XP: {{ baseXp + bonusXp }}</p>
    <p class="tag">{{ badge.toUpperCase() }}</p>
  `,
})
export class AppComponent {
  username = "Nova";
  baseXp = 120;
  bonusXp = 30;
  badge = "explorer";
}
=== tests
expr | Renders the personalized greeting | $text("h1") === "Welcome, Nova!"
expr | Calculates and displays Total XP: 150 | $text(".xp") === "Total XP: 150"
expr | Displays the uppercased badge | $text(".tag") === "EXPLORER"
code | Uses template interpolation for Total XP | /\{\{\s*baseXp\s*\+\s*bonusXp\s*\}\}/
