---
title: Final Project: Campus Portal
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass every requirement and you complete Angular Beginner!

You'll build **Northwind Campus Portal**, a complete multi-page Angular application bringing together everything you've learned:

- **Shared `PortalService`** (`@Injectable({ providedIn: "root" })`) managing courses and enrolled IDs with `signal()` and `computed()`
- **Reusable `CourseCardComponent`** with `input()`, `output()`, `RouterLink`, and built-in pipes (`uppercase`, `currency`)
- **Angular Router** (`provideRouter`, `<router-outlet>`, `routerLink`, `routerLinkActive`, `ActivatedRoute`, `Router`, and a `**` 404 route)
- **Validated `ReactiveFormsModule` Enrollment Form** (`FormGroup`, `FormControl`, `Validators`)

Build one piece at a time and test your app in the **Preview** tab as you go!
=== task
1. `main.ts`: bootstrap `AppComponent` with `provideRouter(routes)`.
2. `app/app.routes.ts`: configure routes:
   - `""` → `CatalogComponent`
   - `"courses/:id"` → `CourseDetailComponent`
   - `"enroll"` → `EnrollComponent`
   - `"**"` → `NotFoundComponent`
3. `app/app.component.ts`: render `<nav>` with links to `/` (`Courses`), `/enroll` (`Enroll`), using `routerLink` and `routerLinkActive="active"`, plus `<span class="enrolled-count">Enrolled: {{ portal.enrolledIds().length }}</span>` and `<router-outlet></router-outlet>`.
4. `app/portal.service.ts`: complete `PortalService` (`@Injectable({ providedIn: "root" })`) with:
   - `courses` list (`ng-101` "Angular Core" / `code` / `120`, `ng-201` "Reactive Forms" / `forms` / `95`, `ng-301` "Router Mastery" / `routing` / `110`)
   - `enrolledIds = signal<string[]>([])`
   - `getCourses()`, `getCourse(id: string)`, `isEnrolled(id: string)`, and `enroll(id: string)` (adds `id` if not already enrolled).
5. `app/course-card.component.ts`: `CourseCardComponent` (`selector: "app-course-card"`) accepting `course = input.required<Course>()` and `enrolled = input(false)`, emitting `join = output<string>()`. Render `<h3>{{ course().title }}</h3>`, `<span class="tag">{{ course().tag | uppercase }}</span>`, `<p class="fee">{{ course().fee | currency:'USD' }}</p>`, `<a class="details" [routerLink]="['/courses', course().id]">Details</a>`, and `<button class="join" [disabled]="enrolled()" (click)="join.emit(course().id)">{{ enrolled() ? "Enrolled" : "Quick Enroll" }}</button>`.
6. `app/catalog.component.ts`: render `<h1>Campus Courses</h1>`, an `<input class="search" [(ngModel)]="query" />` filtering courses by title, and `<app-course-card>` for each matching course (with `@empty { <p class="empty">No matching courses.</p> }`).
7. `app/course-detail.component.ts`: read `id` via `ActivatedRoute`, show `<h1>{{ course.title }}</h1>`, `<p class="fee">{{ course.fee | currency:'USD' }}</p>`, and `<button class="join" (click)="portal.enroll(course.id)">Enroll now</button>`; if missing, show `<h1>Course not found</h1>`.
8. `app/enroll.component.ts`: build `enrollForm` (`FormGroup`) with `studentName` (`required`, `minLength(3)`), `email` (`required`, `email`), and `courseId` (`required`). Show `<select formControlName="courseId">` listing every course (`[value]="c.id"`). On `(ngSubmit)`, call `portal.enroll(courseId)`, show `<p class="success">{{ studentName }} enrolled!</p>`, and reset the form.
9. `app/not-found.component.ts`: show `<h1>Page not found</h1>` and a button calling `router.navigate(["/"])`.
=== hint
Remember to include `FormsModule` in `CatalogComponent` (for `[(ngModel)]`), `ReactiveFormsModule` in `EnrollComponent`, and `RouterOutlet`, `RouterLink`, `RouterLinkActive` in `AppComponent`.
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";

bootstrapApplication(AppComponent);

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { CatalogComponent } from "./catalog.component";
import { CourseDetailComponent } from "./course-detail.component";
import { EnrollComponent } from "./enroll.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [];

==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { PortalService } from "./portal.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <nav>
      <a>Courses</a>
      <a>Enroll</a>
      <span class="enrolled-count">Enrolled: 0</span>
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {
  portal = inject(PortalService);
}

==> app/portal.service.ts <==
import { Injectable, signal } from "@angular/core";

export type Course = { id: string; title: string; tag: string; fee: number };

@Injectable({ providedIn: "root" })
export class PortalService {
  private courses: Course[] = [
    { id: "ng-101", title: "Angular Core", tag: "core", fee: 120 },
    { id: "ng-201", title: "Reactive Forms", tag: "forms", fee: 95 },
    { id: "ng-301", title: "Router Mastery", tag: "routing", fee: 110 },
  ];
  enrolledIds = signal<string[]>([]);

  getCourses() { return this.courses; }
  getCourse(id: string) { return this.courses.find((c) => c.id === id) ?? null; }
}

==> app/course-card.component.ts <==
import { Component, input, output } from "@angular/core";
import { Course } from "./portal.service";

@Component({
  selector: "app-course-card",
  standalone: true,
  imports: [],
  template: `<div class="card"></div>`,
})
export class CourseCardComponent {
  course = input.required<Course>();
  enrolled = input(false);
  join = output<string>();
}

==> app/catalog.component.ts <==
import { Component, inject } from "@angular/core";
import { PortalService } from "./portal.service";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [],
  template: `<h1>Campus Courses</h1>`,
})
export class CatalogComponent {
  portal = inject(PortalService);
}

==> app/course-detail.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-course-detail",
  standalone: true,
  template: `<h1>Course Detail</h1>`,
})
export class CourseDetailComponent {}

==> app/enroll.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-enroll",
  standalone: true,
  template: `<h1>Course Enrollment</h1>`,
})
export class EnrollComponent {}

==> app/not-found.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `<h1>Page not found</h1>`,
})
export class NotFoundComponent {}
=== solution
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { CatalogComponent } from "./catalog.component";
import { CourseDetailComponent } from "./course-detail.component";
import { EnrollComponent } from "./enroll.component";
import { NotFoundComponent } from "./not-found.component";

export const routes: Routes = [
  { path: "", component: CatalogComponent },
  { path: "courses/:id", component: CourseDetailComponent },
  { path: "enroll", component: EnrollComponent },
  { path: "**", component: NotFoundComponent },
];

==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { RouterOutlet, RouterLink, RouterLinkActive } from "@angular/router";
import { PortalService } from "./portal.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav>
      <a routerLink="/" routerLinkActive="active">Courses</a>
      <a routerLink="/enroll" routerLinkActive="active">Enroll</a>
      <span class="enrolled-count">Enrolled: {{ portal.enrolledIds().length }}</span>
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class AppComponent {
  portal = inject(PortalService);
}

==> app/portal.service.ts <==
import { Injectable, signal } from "@angular/core";

export type Course = { id: string; title: string; tag: string; fee: number };

@Injectable({ providedIn: "root" })
export class PortalService {
  private courses: Course[] = [
    { id: "ng-101", title: "Angular Core", tag: "core", fee: 120 },
    { id: "ng-201", title: "Reactive Forms", tag: "forms", fee: 95 },
    { id: "ng-301", title: "Router Mastery", tag: "routing", fee: 110 },
  ];
  enrolledIds = signal<string[]>([]);

  getCourses() {
    return this.courses;
  }

  getCourse(id: string) {
    return this.courses.find((c) => c.id === id) ?? null;
  }

  isEnrolled(id: string) {
    return this.enrolledIds().includes(id);
  }

  enroll(id: string) {
    if (!this.isEnrolled(id)) {
      this.enrolledIds.update((list) => [...list, id]);
    }
  }
}

==> app/course-card.component.ts <==
import { Component, input, output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Course } from "./portal.service";

@Component({
  selector: "app-course-card",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="card">
      <h3>{{ course().title }}</h3>
      <span class="tag">{{ course().tag | uppercase }}</span>
      <p class="fee">{{ course().fee | currency:'USD' }}</p>
      <a class="details" [routerLink]="['/courses', course().id]">Details</a>
      <button class="join" [disabled]="enrolled()" (click)="join.emit(course().id)">
        {{ enrolled() ? "Enrolled" : "Quick Enroll" }}
      </button>
    </div>
  `,
})
export class CourseCardComponent {
  course = input.required<Course>();
  enrolled = input(false);
  join = output<string>();
}

==> app/catalog.component.ts <==
import { Component, inject, signal, computed } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { PortalService } from "./portal.service";
import { CourseCardComponent } from "./course-card.component";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [FormsModule, CourseCardComponent],
  template: `
    <h1>Campus Courses</h1>
    <input class="search" type="text" [(ngModel)]="query" placeholder="Filter courses" />
    <div class="grid">
      @for (course of filtered(); track course.id) {
        <app-course-card
          [course]="course"
          [enrolled]="portal.isEnrolled(course.id)"
          (join)="portal.enroll($event)"
        />
      } @empty {
        <p class="empty">No matching courses.</p>
      }
    </div>
  `,
})
export class CatalogComponent {
  portal = inject(PortalService);
  query = signal("");
  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q
      ? this.portal.getCourses().filter((c) => c.title.toLowerCase().includes(q))
      : this.portal.getCourses();
  });
}

==> app/course-detail.component.ts <==
import { Component, inject } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { PortalService } from "./portal.service";

@Component({
  selector: "app-course-detail",
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    @if (course) {
      <h1>{{ course.title }}</h1>
      <p class="fee">{{ course.fee | currency:'USD' }}</p>
      <button class="join" (click)="portal.enroll(course.id)">Enroll now</button>
    } @else {
      <h1>Course not found</h1>
    }
  `,
})
export class CourseDetailComponent {
  private route = inject(ActivatedRoute);
  portal = inject(PortalService);
  course = this.portal.getCourse(this.route.snapshot.paramMap.get("id") || "");
}

==> app/enroll.component.ts <==
import { Component, inject, signal } from "@angular/core";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";
import { PortalService } from "./portal.service";

@Component({
  selector: "app-enroll",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Course Enrollment</h1>
    <form [formGroup]="enrollForm" (ngSubmit)="submit()">
      <input name="studentName" type="text" formControlName="studentName" placeholder="Student name" />
      <input name="email" type="email" formControlName="email" placeholder="Email" />
      <select name="courseId" formControlName="courseId">
        @for (c of portal.getCourses(); track c.id) {
          <option [value]="c.id">{{ c.title }}</option>
        }
      </select>
      <button class="submit-btn" type="submit" [disabled]="enrollForm.invalid">Submit Enrollment</button>
    </form>
    @if (message()) {
      <p class="success">{{ message() }}</p>
    }
  `,
})
export class EnrollComponent {
  portal = inject(PortalService);
  message = signal<string | null>(null);
  enrollForm = new FormGroup({
    studentName: new FormControl("", [Validators.required, Validators.minLength(3)]),
    email: new FormControl("", [Validators.required, Validators.email]),
    courseId: new FormControl("ng-101", Validators.required),
  });

  submit() {
    if (this.enrollForm.invalid) return;
    const { studentName, courseId } = this.enrollForm.value;
    if (courseId) this.portal.enroll(courseId);
    this.message.set(`${studentName} enrolled!`);
    this.enrollForm.reset({ studentName: "", email: "", courseId: "ng-101" });
  }
}

==> app/not-found.component.ts <==
import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: `
    <h1>Page not found</h1>
    <button class="home" (click)="router.navigate(['/'])">Back to courses</button>
  `,
})
export class NotFoundComponent {
  router = inject(Router);
}
=== tests
expr | Home lists all 3 courses with formatted tags and fees | $text("h1") === "Campus Courses" && $$("app-course-card").length === 3 && $text("app-course-card:first-child .tag") === "CORE" && $text("app-course-card:first-child .fee") === "$120.00"
expr | Search filters courses and shows @empty for no matches | (await $type(".search", "router"), $$("app-course-card").length === 1 && $text("app-course-card h3") === "Router Mastery", await $type(".search", "rust"), $text(".empty") === "No matching courses.")
expr | Quick Enroll updates enrolled counter and disables button | (await $click("app-course-card:first-child .join"), $text(".enrolled-count") === "Enrolled: 1" && $("app-course-card:first-child .join")?.disabled === true)
expr | Clicking Details opens /courses/ng-201 and enrolls | (await $click("a[href='/courses/ng-201']"), $path() === "/courses/ng-201" && $text("h1") === "Reactive Forms" && $text(".fee") === "$95.00" && (await $click("button.join"), $text(".enrolled-count") === "Enrolled: 1"))
expr | Unknown course id shows Course not found | (await $visit("/courses/unknown"), $text("h1") === "Course not found")
expr | Enrollment form validates and enrolls student | (await $click("a[href='/enroll']"), $path() === "/enroll" && $("button.submit-btn")?.disabled === true && (await $type("input[name=studentName]", "Tessa"), await $type("input[name=email]", "tessa@campus.edu"), await $type("select[name=courseId]", "ng-301"), await $submit("form"), $text(".success") === "Tessa enrolled!" && $text(".enrolled-count") === "Enrolled: 1"))
expr | Unknown route renders Page not found and navigates home | (await $visit("/unknown-page"), $text("h1") === "Page not found" && (await $click("button.home"), $path() === "/" && $text("h1") === "Campus Courses"))
