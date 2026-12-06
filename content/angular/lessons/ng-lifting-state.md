---
title: Lifting State to a Parent
kind: theory_practice
---
=== theory
When two sibling components need to stay in sync — such as a filter bar and a product list — keep the shared state in their common **parent** component!

1. The parent owns the state (`selectedCategory = signal("all")`).
2. The first child emits changes up with `output()`.
3. The parent passes the updated state down to the second child via `input()`.

This one-way data flow makes it easy to trace how every change happens.
=== task
Coordinate `FilterTabsComponent` and `CourseListComponent` through `AppComponent`:
1. In `app/filter-tabs.component.ts`, accept `active = input("all")` and declare `selected = output<string>()`. Render buttons for `"all"`, `"core"`, and `"forms"` that emit on click and toggle `[class.active]="active() === ..."`.
2. In `app/course-list.component.ts`, accept `courses = input.required<{ id: number; title: string; topic: string }[]>()`.
3. In `app/app.component.ts`, keep `topic = signal("all")` and `filtered = computed(() => ...)` and pass `[courses]="filtered()"` to `<app-course-list>`.
=== hint
In `AppComponent`, write `filtered = computed(() => this.topic() === "all" ? this.allCourses : this.allCourses.filter(c => c.topic === this.topic()))`.
=== starter
==> app/app.component.ts <==
import { Component, signal, computed } from "@angular/core";
import { FilterTabsComponent } from "./filter-tabs.component";
import { CourseListComponent } from "./course-list.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FilterTabsComponent, CourseListComponent],
  template: `
    <app-filter-tabs />
    <app-course-list [courses]="allCourses" />
  `,
})
export class AppComponent {
  allCourses = [
    { id: 1, title: "Components", topic: "core" },
    { id: 2, title: "Signals", topic: "core" },
    { id: 3, title: "Reactive Forms", topic: "forms" },
  ];
  topic = signal("all");
}

==> app/filter-tabs.component.ts <==
import { Component, input, output } from "@angular/core";

@Component({
  selector: "app-filter-tabs",
  standalone: true,
  template: `
    <button class="t-all">All</button>
    <button class="t-core">Core</button>
    <button class="t-forms">Forms</button>
  `,
})
export class FilterTabsComponent {
  active = input("all");
  selected = output<string>();
}

==> app/course-list.component.ts <==
import { Component, input } from "@angular/core";

@Component({
  selector: "app-course-list",
  standalone: true,
  template: `
    <ul>
      @for (c of courses(); track c.id) {
        <li>{{ c.title }}</li>
      }
    </ul>
  `,
})
export class CourseListComponent {
  courses = input.required<{ id: number; title: string; topic: string }[]>();
}
=== solution
==> app/app.component.ts <==
import { Component, signal, computed } from "@angular/core";
import { FilterTabsComponent } from "./filter-tabs.component";
import { CourseListComponent } from "./course-list.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FilterTabsComponent, CourseListComponent],
  template: `
    <app-filter-tabs [active]="topic()" (selected)="topic.set($event)" />
    <app-course-list [courses]="filtered()" />
  `,
})
export class AppComponent {
  allCourses = [
    { id: 1, title: "Components", topic: "core" },
    { id: 2, title: "Signals", topic: "core" },
    { id: 3, title: "Reactive Forms", topic: "forms" },
  ];
  topic = signal("all");
  filtered = computed(() =>
    this.topic() === "all" ? this.allCourses : this.allCourses.filter((c) => c.topic === this.topic()),
  );
}

==> app/filter-tabs.component.ts <==
import { Component, input, output } from "@angular/core";

@Component({
  selector: "app-filter-tabs",
  standalone: true,
  template: `
    <button class="t-all" [class.active]="active() === 'all'" (click)="selected.emit('all')">All</button>
    <button class="t-core" [class.active]="active() === 'core'" (click)="selected.emit('core')">Core</button>
    <button class="t-forms" [class.active]="active() === 'forms'" (click)="selected.emit('forms')">Forms</button>
  `,
})
export class FilterTabsComponent {
  active = input("all");
  selected = output<string>();
}

==> app/course-list.component.ts <==
import { Component, input } from "@angular/core";

@Component({
  selector: "app-course-list",
  standalone: true,
  template: `
    <ul>
      @for (c of courses(); track c.id) {
        <li>{{ c.title }}</li>
      }
    </ul>
  `,
})
export class CourseListComponent {
  courses = input.required<{ id: number; title: string; topic: string }[]>();
}
=== tests
expr | Shows all 3 courses initially with All active | $$("app-course-list li").length === 3 && $(".t-all")?.classList.contains("active") === true
expr | Selecting Core filters to 2 courses | (await $click(".t-core"), $$("app-course-list li").length === 2 && $(".t-core")?.classList.contains("active") === true)
expr | Selecting Forms filters to Reactive Forms | (await $click(".t-forms"), $$("app-course-list li").length === 1 && $text("app-course-list li") === "Reactive Forms")
