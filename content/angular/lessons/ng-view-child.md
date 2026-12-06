---
title: Accessing Elements with @ViewChild
kind: theory_practice
---
=== theory
Earlier you saw how `#myInput` creates a template reference inside HTML. When your **TypeScript class** needs direct access to that element (for instance, to read or clear it, or call `.focus()`), use **`@ViewChild`**:

```ts
import { Component, ViewChild, ElementRef } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input #box type="text" />
    <button (click)="focusBox()">Focus</button>
  `,
})
export class AppComponent {
  @ViewChild("box") boxRef!: ElementRef<HTMLInputElement>;

  focusBox() {
    this.boxRef.nativeElement.focus();
  }
}
```

`@ViewChild("box")` matches `#box` in the template and binds it right after the view renders.
=== task
In `AppComponent`:
1. Import `ViewChild` and `ElementRef` from `"@angular/core"`.
2. Add `@ViewChild("noteInput") noteRef!: ElementRef<HTMLInputElement>;`.
3. In `presetAndFocus()`, set `this.noteRef.nativeElement.value = "Ready to type";`, call `this.noteRef.nativeElement.focus()`, and update `this.status.set("Focused")`.
4. Wire `<button (click)="presetAndFocus()">Prepare input</button>` and display `<p class="status">{{ status() }}</p>`.
=== hint
Make sure the string inside `@ViewChild("noteInput")` matches `#noteInput` on the `<input>` element.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input #noteInput type="text" />
    <button (click)="presetAndFocus()">Prepare input</button>
    <p class="status">{{ status() }}</p>
  `,
})
export class AppComponent {
  status = signal("Idle");

  presetAndFocus() {}
}
=== solution
import { Component, signal, ViewChild, ElementRef } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input #noteInput type="text" />
    <button (click)="presetAndFocus()">Prepare input</button>
    <p class="status">{{ status() }}</p>
  `,
})
export class AppComponent {
  @ViewChild("noteInput") noteRef!: ElementRef<HTMLInputElement>;
  status = signal("Idle");

  presetAndFocus() {
    this.noteRef.nativeElement.value = "Ready to type";
    this.noteRef.nativeElement.focus();
    this.status.set("Focused");
  }
}
=== tests
code | Uses @ViewChild("noteInput") | /@ViewChild\s*\(\s*["']noteInput["']\s*\)/
expr | Clicking Prepare input sets input value and status | (await $click("button"), $("input").value === "Ready to type" && $text(".status") === "Focused")
