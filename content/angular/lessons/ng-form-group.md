---
title: FormGroup and Validators
kind: theory_practice
---
=== theory
A **`FormGroup`** groups multiple `FormControl` instances into one form object:

```ts
profileForm = new FormGroup({
  name: new FormControl("", Validators.required),
  email: new FormControl("", [Validators.required, Validators.email]),
});
```

Connect it to your `<form>` with `[formGroup]="profileForm"`, and connect each input by key using `formControlName="..."`:

```html
<form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
  <input formControlName="name" />
  <input formControlName="email" />
  <button [disabled]="profileForm.invalid">Submit</button>
</form>
```

`profileForm.value` automatically gives you `{ name, email }`, and `profileForm.valid` is `true` only when **all** controls pass their validators!
=== task
Build a contact form using `FormGroup`:
1. Create `contactForm = new FormGroup({ name: new FormControl("", Validators.required), email: new FormControl("", [Validators.required, Validators.email]) })`.
2. Bind `[formGroup]="contactForm"` and `(ngSubmit)="submit()"` on `<form>`, and `formControlName="name"` and `formControlName="email"` on the two inputs.
3. Disable the submit button with `[disabled]="contactForm.invalid"`.
4. In `submit()`, store `this.submitted = this.contactForm.value` and display `@if (submitted) { <p class="done">{{ submitted.name }} &lt;{{ submitted.email }}&gt;</p> }`.
=== hint
Use `formControlName="name"` and `formControlName="email"` (without square brackets, since they are plain string names matching the `FormGroup` keys).
=== starter
import { Component } from "@angular/core";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <input name="name" type="text" placeholder="Name" />
      <input name="email" type="email" placeholder="Email" />
      <button type="submit">Send</button>
    </form>
  `,
})
export class AppComponent {
  submitted: { name?: string | null; email?: string | null } | null = null;
}
=== solution
import { Component } from "@angular/core";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="contactForm" (ngSubmit)="submit()">
      <input name="name" type="text" formControlName="name" placeholder="Name" />
      <input name="email" type="email" formControlName="email" placeholder="Email" />
      <button type="submit" [disabled]="contactForm.invalid">Send</button>
    </form>
    @if (submitted) {
      <p class="done">{{ submitted.name }} &lt;{{ submitted.email }}&gt;</p>
    }
  `,
})
export class AppComponent {
  contactForm = new FormGroup({
    name: new FormControl("", Validators.required),
    email: new FormControl("", [Validators.required, Validators.email]),
  });
  submitted: { name?: string | null; email?: string | null } | null = null;

  submit() {
    if (this.contactForm.valid) {
      this.submitted = this.contactForm.value;
    }
  }
}
=== tests
code | Uses FormGroup | /new\s+FormGroup/
code | Uses formControlName bindings | /formControlName\s*=/
expr | Invalid email keeps submit disabled | (await $type("input[name=name]", "Sam"), await $type("input[name=email]", "not-an-email"), $("button")?.disabled === true)
expr | Valid form submits name and email | (await $type("input[name=name]", "Sam"), await $type("input[name=email]", "sam@site.com"), $("button")?.disabled === false && (await $submit("form"), $text(".done") === "Sam <sam@site.com>"))
