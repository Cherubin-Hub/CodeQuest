---
title: Chaining Pipes and json
kind: theory_practice
---
=== theory
You can **chain** pipes left-to-right just like a pipeline — each pipe passes its output into the next:

```html
<p>{{ fullName | slice:0:5 | uppercase }}</p>
```

Angular also provides the handy **`json`** pipe for inspecting objects during debugging:

```html
<pre>{{ user | json }}</pre>
```
=== task
In `AppComponent`:
1. In `<p class="code">`, chain `slice:0:3` and `uppercase` on `city` so `"toronto"` becomes `"TOR"`.
2. In `<p class="joined">`, format `launchDate` with `date:'yyyy-MM-dd'` and `uppercase` (or just `date:'mediumDate' | uppercase`) — specifically, pipe `launchDate | date:'mediumDate' | uppercase`.
3. In `<pre class="debug">`, render `{{ config | json }}`.
=== hint
Remember to import `CommonModule` in `AppComponent`'s `imports` array.
=== starter
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule],
  template: `
    <p class="code">{{ city }}</p>
    <p class="joined">{{ launchDate }}</p>
    <pre class="debug"></pre>
  `,
})
export class AppComponent {
  city = "toronto";
  launchDate = "2026-09-01";
  config = { mode: "pro", retries: 3 };
}
=== solution
import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule],
  template: `
    <p class="code">{{ city | slice:0:3 | uppercase }}</p>
    <p class="joined">{{ launchDate | date:'mediumDate' | uppercase }}</p>
    <pre class="debug">{{ config | json }}</pre>
  `,
})
export class AppComponent {
  city = "toronto";
  launchDate = "2026-09-01";
  config = { mode: "pro", retries: 3 };
}
=== tests
expr | Slices and uppercases city to TOR | $text(".code") === "TOR"
expr | Chains date and uppercase pipes | $text(".joined") === "SEP 1, 2026"
expr | Displays formatted JSON | $text(".debug").includes('"mode": "pro"') && $text(".debug").includes('"retries": 3')
