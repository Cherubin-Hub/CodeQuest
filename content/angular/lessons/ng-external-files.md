---
title: External Templates and Styles
kind: theory_practice
---
=== theory
Small components often use inline `template` and `styles`, while larger Angular components split their TypeScript, HTML, and CSS into separate files:

- `app.component.ts` — the TypeScript class
- `app.component.html` — the HTML template
- `app.component.css` — the stylesheet

In `@Component`, you point to those files with `templateUrl` and `styleUrl`:

```ts
@Component({
  selector: "app-root",
  standalone: true,
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  heading = "Split Files!";
}
```

Notice the file tabs at the top of the editor — you can switch between `app/app.component.ts`, `app/app.component.html`, and `app/app.component.css`, or add new files anytime.
=== task
Wire up the three files:
1. In `app/app.component.ts`, replace `template` with `templateUrl: "./app.component.html"` and add `styleUrl: "./app.component.css"`.
2. In `app/app.component.html`, display `{{ title }}` inside an `<h1>` and `{{ subtitle }}` inside a `<p>`.
3. In `app/app.component.css`, give `h1` the color `#c3002f`.
=== hint
Remove `template: ...` from `@Component` and add `templateUrl: "./app.component.html"` and `styleUrl: "./app.component.css"`. Then fill in the HTML and CSS tabs.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<p>Replace me with templateUrl</p>`,
})
export class AppComponent {
  title = "Modular Angular";
  subtitle = "HTML, CSS, and TypeScript working together.";
}

==> app/app.component.html <==
<!-- Display title in <h1> and subtitle in <p> -->

==> app/app.component.css <==
/* Style h1 with color: #c3002f; */
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {
  title = "Modular Angular";
  subtitle = "HTML, CSS, and TypeScript working together.";
}

==> app/app.component.html <==
<h1>{{ title }}</h1>
<p>{{ subtitle }}</p>

==> app/app.component.css <==
h1 {
  color: #c3002f;
}
=== tests
code | Uses templateUrl and styleUrl | /templateUrl\s*:\s*["']\.\/app\.component\.html["']/
code | Uses styleUrl for CSS | /styleUrl\s*:\s*["']\.\/app\.component\.css["']/
expr | Renders title from the external template | $text("h1") === "Modular Angular"
expr | Renders subtitle from the external template | $text("p") === "HTML, CSS, and TypeScript working together."
