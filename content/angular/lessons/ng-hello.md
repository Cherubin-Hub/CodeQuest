---
title: Hello, Angular!
kind: theory_practice
---
=== theory
**Angular** is a framework for building interactive web applications with TypeScript, HTML templates, and structured components.

Every Angular screen is built out of **components**. A modern standalone component is a TypeScript class decorated with `@Component`:

```ts
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<h1>Welcome aboard!</h1>`,
})
export class AppComponent {}
```

Three key pieces make up that decorator:
- `selector`: the HTML tag name for the component (`<app-root>`)
- `standalone: true`: marks the component as self-contained
- `template`: the HTML markup Angular draws on screen

Press **Run** to see your `AppComponent` come alive in the **Preview** tab.
=== task
Update the `template` of `AppComponent` so it renders an `<h1>` heading with the text `Hello, Angular!`.
=== hint
Put `<h1>Hello, Angular!</h1>` inside the `template` backticks.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <!-- Add your <h1> heading here -->
  `,
})
export class AppComponent {}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<h1>Hello, Angular!</h1>`,
})
export class AppComponent {}
=== tests
code | Uses the @Component decorator | /@Component\s*\(/
expr | Renders an h1 heading | $("h1") !== null
expr | The heading says Hello, Angular! | $text("h1") === "Hello, Angular!"
