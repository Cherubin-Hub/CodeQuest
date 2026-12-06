---
title: Passing Data with @Input()
kind: theory_practice
---
=== theory
To make a child component reusable, let the parent pass data into it using **`@Input()`**:

```ts
import { Component, Input } from "@angular/core";

@Component({
  selector: "app-tag",
  standalone: true,
  template: `<span class="tag">{{ label }}</span>`,
})
export class TagComponent {
  @Input() label = "Default";
}
```

The parent can pass either a plain string attribute (`label="New"`) or a bound expression (`[label]="currentTag"`):

```html
<app-tag label="Angular" />
<app-tag [label]="topic" />
```
=== task
Make `StatCardComponent` reusable with `@Input()`:
1. In `app/stat-card.component.ts`, import `Input` from `"@angular/core"` and add `@Input() title = "";` and `@Input() value = 0;`.
2. In `StatCardComponent`'s template, display `<h3>{{ title }}</h3>` and `<p class="val">{{ value }}</p>`.
3. In `app/app.component.ts`, render two `<app-stat-card>` elements:
   - First with `title="Lessons"` and `[value]="lessonsCompleted"`
   - Second with `title="Streak"` and `[value]="streakDays"`
=== hint
Use `title="Lessons"` for static text or `[title]="'Lessons'"` and `[value]="lessonsCompleted"` for numbers on `<app-stat-card>`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { StatCardComponent } from "./stat-card.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StatCardComponent],
  template: `
    <div class="grid">
      <!-- Render two <app-stat-card> components here -->
    </div>
  `,
})
export class AppComponent {
  lessonsCompleted = 18;
  streakDays = 5;
}

==> app/stat-card.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-stat-card",
  standalone: true,
  template: `
    <div class="stat">
      <h3></h3>
      <p class="val"></p>
    </div>
  `,
})
export class StatCardComponent {}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { StatCardComponent } from "./stat-card.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StatCardComponent],
  template: `
    <div class="grid">
      <app-stat-card title="Lessons" [value]="lessonsCompleted" />
      <app-stat-card title="Streak" [value]="streakDays" />
    </div>
  `,
})
export class AppComponent {
  lessonsCompleted = 18;
  streakDays = 5;
}

==> app/stat-card.component.ts <==
import { Component, Input } from "@angular/core";

@Component({
  selector: "app-stat-card",
  standalone: true,
  template: `
    <div class="stat">
      <h3>{{ title }}</h3>
      <p class="val">{{ value }}</p>
    </div>
  `,
})
export class StatCardComponent {
  @Input() title = "";
  @Input() value = 0;
}
=== tests
code | Uses @Input() decorator | /@Input\s*\(/
expr | Renders two stat cards | $$("app-stat-card").length === 2
expr | Displays Lessons 18 and Streak 5 | $text("app-stat-card:first-child h3") === "Lessons" && $text("app-stat-card:first-child .val") === "18" && $text("app-stat-card:last-child h3") === "Streak" && $text("app-stat-card:last-child .val") === "5"
