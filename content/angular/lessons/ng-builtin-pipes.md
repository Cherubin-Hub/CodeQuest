---
title: Text and Date Pipes
kind: theory_practice
---
=== theory
**Pipes** format values right inside an Angular template using the `|` operator — without changing the original data on your component:

```html
<h1>{{ title | uppercase }}</h1>
<p>{{ subtitle | titlecase }}</p>
<p>{{ releasedOn | date:'mediumDate' }}</p>
```

To use built-in pipes in a standalone component, import `CommonModule` (or specific pipe classes like `UpperCasePipe`, `DatePipe`) from `"@angular/common"` and list it in `imports`.
=== task
In `AppComponent`:
1. Import `CommonModule` from `"@angular/common"` and add it to `imports`.
2. Format `headline` with `uppercase` inside `<h1>`.
3. Format `author` with `titlecase` inside `<p class="author">`.
4. Format `publishedAt` with `date:'mediumDate'` inside `<p class="date">`.
=== hint
Add `CommonModule` to `imports: [CommonModule]`, then write `{{ headline | uppercase }}`, `{{ author | titlecase }}`, and `{{ publishedAt | date:'mediumDate' }}`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <h1>{{ headline }}</h1>
    <p class="author">{{ author }}</p>
    <p class="date">{{ publishedAt }}</p>
  `,
})
export class AppComponent {
  headline = "angular pipes";
  author = "grace hopper";
  publishedAt = "2026-05-14";
}
=== solution
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>{{ headline | uppercase }}</h1>
    <p class="author">{{ author | titlecase }}</p>
    <p class="date">{{ publishedAt | date:'mediumDate' }}</p>
  `,
})
export class AppComponent {
  headline = "angular pipes";
  author = "grace hopper";
  publishedAt = "2026-05-14";
}
=== tests
code | Uses uppercase, titlecase, and date pipes | /\|\s*uppercase[\s\S]*\|\s*titlecase[\s\S]*\|\s*date/
expr | Formats headline in uppercase | $text("h1") === "ANGULAR PIPES"
expr | Formats author in titlecase | $text(".author") === "Grace Hopper"
expr | Formats date with mediumDate | $text(".date") === "May 14, 2026"
