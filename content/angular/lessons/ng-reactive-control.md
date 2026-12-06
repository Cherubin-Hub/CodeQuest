---
title: Reactive Forms with FormControl
kind: theory_practice
---
=== theory
For more control and explicit validation in TypeScript, Angular provides **Reactive Forms** via `ReactiveFormsModule`:

```ts
import { Component } from "@angular/core";
import { ReactiveFormsModule, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <input [formControl]="nameCtrl" />
    <p>Valid: {{ nameCtrl.valid }}</p>
  `,
})
export class AppComponent {
  nameCtrl = new FormControl("", Validators.required);
}
```

A `FormControl` tracks `.value`, `.valid`, `.invalid`, `.touched`, `.dirty`, and `.errors` right in TypeScript!
=== task
In `AppComponent`:
1. Import `ReactiveFormsModule`, `FormControl`, and `Validators` from `"@angular/forms"` and add `ReactiveFormsModule` to `imports`.
2. Create `username = new FormControl("", [Validators.required, Validators.minLength(4)])`.
3. Bind `[formControl]="username"` on the `<input>` and `[disabled]="username.invalid"` on `<button (click)="apply()">Save</button>`.
4. Inside `apply()`, set `this.saved = this.username.value || ""`.
5. Show `@if (username.invalid && username.touched) { <p class="err">At least 4 characters required.</p> }` and `@if (saved) { <p class="saved">Saved: {{ saved }}</p> }`.
=== hint
Pass `[Validators.required, Validators.minLength(4)]` as the second argument to `new FormControl("", ...)`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <input type="text" placeholder="Username" />
    <button (click)="apply()">Save</button>
  `,
})
export class AppComponent {
  saved = "";
  apply() {}
}
=== solution
import { Component } from "@angular/core";
import { ReactiveFormsModule, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <input type="text" [formControl]="username" placeholder="Username" />
    <button (click)="apply()" [disabled]="username.invalid">Save</button>
    @if (username.invalid && username.touched) {
      <p class="err">At least 4 characters required.</p>
    }
    @if (saved) {
      <p class="saved">Saved: {{ saved }}</p>
    }
  `,
})
export class AppComponent {
  username = new FormControl("", [Validators.required, Validators.minLength(4)]);
  saved = "";

  apply() {
    this.saved = this.username.value || "";
  }
}
=== tests
code | Uses ReactiveFormsModule and FormControl | /ReactiveFormsModule[\s\S]*new\s+FormControl/
expr | Button starts disabled | $("button")?.disabled === true
expr | Short input shows validation error and keeps button disabled | (await $type("input", "ab"), $("button")?.disabled === true && $text(".err") === "At least 4 characters required.")
expr | Valid input enables button and saves | (await $type("input", "angular"), $("button")?.disabled === false && $(".err") === null && (await $click("button"), $text(".saved") === "Saved: angular"))
