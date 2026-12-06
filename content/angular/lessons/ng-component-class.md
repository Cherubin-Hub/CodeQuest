---
title: Component Class and Properties
kind: theory_practice
---
=== theory
An Angular component pairs a **TypeScript class** (your data and logic) with an **HTML template** (what the user sees).

Any property you declare on the class can be displayed inside the template using double curly braces `{{ ... }}`:

```ts
@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ appName }}</h1>
    <p>Version {{ version }}</p>
  `,
})
export class AppComponent {
  appName = "Starlight";
  version = 2;
}
```

Keeping your data as typed properties on the class makes templates clean and easy to read.
=== task
In `AppComponent`:
1. Add a `title` property set to `"Mission Control"`.
2. Add a `status` property set to `"Online"`.
3. Display `title` inside an `<h1>` and `status` inside a `<p>` using `{{ ... }}`.
=== hint
Declare `title = "Mission Control";` and `status = "Online";` inside `class AppComponent`, then write `<h1>{{ title }}</h1>` and `<p>{{ status }}</p>` in `template`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1></h1>
    <p></p>
  `,
})
export class AppComponent {
  // Add title and status properties here
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>{{ title }}</h1>
    <p>{{ status }}</p>
  `,
})
export class AppComponent {
  title = "Mission Control";
  status = "Online";
}
=== tests
code | Reads properties with {{ }} | /\{\{\s*title\s*\}\}/
expr | Has title and status on the component | $instance().title === "Mission Control" && $instance().status === "Online"
expr | Displays the title in h1 | $text("h1") === "Mission Control"
expr | Displays the status in p | $text("p") === "Online"
