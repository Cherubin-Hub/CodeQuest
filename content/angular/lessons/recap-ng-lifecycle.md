---
title: Recap Challenge
kind: mastery
---
=== theory
Let's combine `ngOnInit()`, `ngOnDestroy()`, and `@ViewChild` in a **Quick Note Modal**!
=== task
1. In `app/note-dialog.component.ts`:
   - Accept `@Input() prompt = "Write a note"`.
   - Use `@ViewChild("draft") draftRef!: ElementRef<HTMLInputElement>;`.
   - In `ngOnInit()`, set `this.heading = "Note: " + this.prompt` and log `"Dialog opened"`.
   - In `ngOnDestroy()`, log `"Dialog closed"`.
   - Add `clearInput()` using `this.draftRef.nativeElement.value = ""` and `this.draftRef.nativeElement.focus()`.
   - Render `<h3>{{ heading }}</h3>`, `<input #draft type="text" />`, and `<button class="clear" (click)="clearInput()">Clear</button>`.
2. In `app/app.component.ts`, toggle `<app-note-dialog prompt="Daily Log" />` with `@if (open())`.
=== hint
Notice `AppComponent` is already wired to toggle `open()`. Fill in `NoteDialogComponent` with the lifecycle methods and `@ViewChild`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { NoteDialogComponent } from "./note-dialog.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [NoteDialogComponent],
  template: `
    <button class="toggle" (click)="open.set(!open())">
      {{ open() ? "Close" : "Open" }}
    </button>
    @if (open()) {
      <app-note-dialog prompt="Daily Log" />
    }
  `,
})
export class AppComponent {
  open = signal(true);
}

==> app/note-dialog.component.ts <==
import { Component, Input } from "@angular/core";

@Component({
  selector: "app-note-dialog",
  standalone: true,
  template: `
    <h3>{{ heading }}</h3>
    <input #draft type="text" />
    <button class="clear">Clear</button>
  `,
})
export class NoteDialogComponent {
  @Input() prompt = "Write a note";
  heading = "";
}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { NoteDialogComponent } from "./note-dialog.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [NoteDialogComponent],
  template: `
    <button class="toggle" (click)="open.set(!open())">
      {{ open() ? "Close" : "Open" }}
    </button>
    @if (open()) {
      <app-note-dialog prompt="Daily Log" />
    }
  `,
})
export class AppComponent {
  open = signal(true);
}

==> app/note-dialog.component.ts <==
import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from "@angular/core";

@Component({
  selector: "app-note-dialog",
  standalone: true,
  template: `
    <h3>{{ heading }}</h3>
    <input #draft type="text" />
    <button class="clear" (click)="clearInput()">Clear</button>
  `,
})
export class NoteDialogComponent implements OnInit, OnDestroy {
  @Input() prompt = "Write a note";
  @ViewChild("draft") draftRef!: ElementRef<HTMLInputElement>;
  heading = "";

  ngOnInit() {
    this.heading = "Note: " + this.prompt;
    console.log("Dialog opened");
  }

  ngOnDestroy() {
    console.log("Dialog closed");
  }

  clearInput() {
    this.draftRef.nativeElement.value = "";
    this.draftRef.nativeElement.focus();
  }
}
=== tests
output | Logs Dialog opened on mount | Dialog opened
expr | Sets heading from @Input in ngOnInit | $text("app-note-dialog h3") === "Note: Daily Log"
expr | Clear button wipes draft input via @ViewChild | (await $type("app-note-dialog input", "Hello"), await $click("app-note-dialog .clear"), $("app-note-dialog input").value === "")
expr | Closing dialog triggers ngOnDestroy | (await $click(".toggle"), $("app-note-dialog") === null && $logs().includes("Dialog closed"))
