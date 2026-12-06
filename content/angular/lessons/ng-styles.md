---
title: Component Styles
kind: theory_practice
---
=== theory
Components can carry their own CSS right inside `@Component` using the `styles` option:

```ts
@Component({
  selector: "app-root",
  standalone: true,
  template: `<h1 class="banner">CodeQuest</h1>`,
  styles: [`
    .banner {
      color: #c3002f;
      font-weight: 800;
    }
  `],
})
export class AppComponent {}
```

You can also target the component's own wrapper element with `:host`:

```css
:host {
  display: block;
  padding: 16px;
}
```

Component styles keep visual styling neatly packaged alongside the markup it belongs to.
=== task
In `AppComponent`:
1. Keep the `<div class="card">` and `<h2>{{ title }}</h2>`.
2. Add a `styles` array to `@Component` that styles `.card` with `border: 2px solid #c3002f;` and `padding: 16px;`, and styles `h2` with `color: #c3002f;`.
=== hint
Add `styles: [\` .card { border: 2px solid #c3002f; padding: 16px; } h2 { color: #c3002f; } \`]` inside the `@Component({ ... })` object.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="card">
      <h2>{{ title }}</h2>
    </div>
  `,
})
export class AppComponent {
  title = "Angular Card";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="card">
      <h2>{{ title }}</h2>
    </div>
  `,
  styles: [`
    .card {
      border: 2px solid #c3002f;
      padding: 16px;
    }
    h2 {
      color: #c3002f;
    }
  `],
})
export class AppComponent {
  title = "Angular Card";
}
=== tests
code | Defines styles in @Component | /styles\s*:/
code | Styles .card with border and padding | /\.card\s*\{[^}]*border\s*:[^}]*#c3002f/is
code | Styles h2 color | /h2\s*\{[^}]*color\s*:\s*#c3002f/is
expr | Renders the heading text | $text("h2") === "Angular Card"
