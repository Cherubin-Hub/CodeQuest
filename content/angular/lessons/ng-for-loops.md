---
title: Rendering Lists with @for
kind: theory_practice
---
=== theory
To display an array of items, Angular uses the `@for` block:

```html
<ul>
  @for (hero of heroes; track hero.id) {
    <li>{{ hero.name }}</li>
  }
</ul>
```

Notice the required `track` expression (`track hero.id`)! `track` tells Angular how to identify each item so that when items are added, removed, or reordered, Angular updates only what changed instead of rebuilding every DOM node.

For arrays of plain strings or numbers with unique values, `track item` works great. For objects, use a unique `id` like `track item.id`.
=== task
Render the `courses` array in `AppComponent`:
1. Inside `<ul>`, use `@for (course of courses; track course.id)`.
2. For each course, render `<li>{{ course.title }} ({{ course.lessons }} lessons)</li>`.
=== hint
Write `@for (course of courses; track course.id) { <li>{{ course.title }} ({{ course.lessons }} lessons)</li> }` inside `<ul>`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h2>Courses</h2>
    <ul>
      <!-- Render courses with @for -->
    </ul>
  `,
})
export class AppComponent {
  courses = [
    { id: 1, title: "Angular Basics", lessons: 12 },
    { id: 2, title: "Signals", lessons: 8 },
    { id: 3, title: "Routing", lessons: 10 },
  ];
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h2>Courses</h2>
    <ul>
      @for (course of courses; track course.id) {
        <li>{{ course.title }} ({{ course.lessons }} lessons)</li>
      }
    </ul>
  `,
})
export class AppComponent {
  courses = [
    { id: 1, title: "Angular Basics", lessons: 12 },
    { id: 2, title: "Signals", lessons: 8 },
    { id: 3, title: "Routing", lessons: 10 },
  ];
}
=== tests
code | Uses @for with track | /@for\s*\(\s*course\s+of\s+courses\s*;\s*track\s+course\.id/
expr | Renders all 3 list items | $$("ul li").length === 3
expr | Displays title and lesson count | $text("li:first-child") === "Angular Basics (12 lessons)" && $text("li:last-child") === "Routing (10 lessons)"
