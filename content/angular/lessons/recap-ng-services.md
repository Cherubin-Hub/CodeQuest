---
title: Recap Challenge
kind: mastery
---
=== theory
Let's combine services, `inject()`, signals, and multiple components in a **Theme & Toast Banner**!
=== task
1. In `app/ui.service.ts`, create `UiService` (`@Injectable({ providedIn: "root" })`) with:
   - `darkMode = signal(false)`
   - `toast = signal<string | null>(null)`
   - `toggleTheme()`: flips `darkMode` and sets `toast` to `"Dark mode on"` or `"Light mode on"`
   - `dismiss()`: sets `toast` to `null`
2. In `app/toolbar.component.ts`, inject `UiService` and render `<button class="theme-btn" (click)="ui.toggleTheme()">{{ ui.darkMode() ? "Light" : "Dark" }}</button>`.
3. In `app/app.component.ts`, inject `UiService`, wrap the page in `<div class="page" [class.dark]="ui.darkMode()">`, render `<app-toolbar />`, and use `@if (ui.toast())` to show `<p class="toast">{{ ui.toast() }} <button class="close" (click)="ui.dismiss()">×</button></p>`.
=== hint
Both `ToolbarComponent` and `AppComponent` inject the same `UiService`, so clicking the toolbar button updates `AppComponent`'s theme class and toast banner immediately.
=== starter
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { ToolbarComponent } from "./toolbar.component";
import { UiService } from "./ui.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ToolbarComponent],
  template: `
    <div class="page">
      <app-toolbar />
    </div>
  `,
})
export class AppComponent {
  ui = inject(UiService);
}

==> app/toolbar.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-toolbar",
  standalone: true,
  template: `<button class="theme-btn">Dark</button>`,
})
export class ToolbarComponent {}

==> app/ui.service.ts <==
import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class UiService {
  darkMode = signal(false);
  toast = signal<string | null>(null);
}
=== solution
==> app/app.component.ts <==
import { Component, inject } from "@angular/core";
import { ToolbarComponent } from "./toolbar.component";
import { UiService } from "./ui.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ToolbarComponent],
  template: `
    <div class="page" [class.dark]="ui.darkMode()">
      <app-toolbar />
      @if (ui.toast()) {
        <p class="toast">
          <span>{{ ui.toast() }}</span>
          <button class="close" (click)="ui.dismiss()">×</button>
        </p>
      }
    </div>
  `,
})
export class AppComponent {
  ui = inject(UiService);
}

==> app/toolbar.component.ts <==
import { Component, inject } from "@angular/core";
import { UiService } from "./ui.service";

@Component({
  selector: "app-toolbar",
  standalone: true,
  template: `
    <button class="theme-btn" (click)="ui.toggleTheme()">
      {{ ui.darkMode() ? "Light" : "Dark" }}
    </button>
  `,
})
export class ToolbarComponent {
  ui = inject(UiService);
}

==> app/ui.service.ts <==
import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class UiService {
  darkMode = signal(false);
  toast = signal<string | null>(null);

  toggleTheme() {
    const next = !this.darkMode();
    this.darkMode.set(next);
    this.toast.set(next ? "Dark mode on" : "Light mode on");
  }

  dismiss() {
    this.toast.set(null);
  }
}
=== tests
expr | Starts in light mode with no toast | $(".page")?.classList.contains("dark") === false && $(".toast") === null && $text(".theme-btn") === "Dark"
expr | Clicking theme button toggles dark mode and shows toast | (await $click(".theme-btn"), $(".page")?.classList.contains("dark") === true && $text(".toast span") === "Dark mode on" && $text(".theme-btn") === "Light")
expr | Clicking close dismisses the toast | (await $click(".theme-btn"), await $click(".close"), $(".toast") === null)
