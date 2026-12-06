---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's put `FormGroup`, `FormControl`, and `Validators` to work in a **Course Signup Form** with field-level error feedback!
=== task
Complete `AppComponent`:
1. Create `signupForm = new FormGroup({ fullName: new FormControl("", [Validators.required, Validators.minLength(3)]), email: new FormControl("", [Validators.required, Validators.email]), age: new FormControl("", [Validators.required, Validators.min(13)]) })`.
2. Wire `[formGroup]="signupForm"`, `(ngSubmit)="register()"`, and `formControlName` for `fullName`, `email`, and `age`.
3. Show helpful error hints:
   - When `signupForm.get('fullName')?.invalid && signupForm.get('fullName')?.touched`: `<p class="err-name">Name must be 3+ chars</p>`
   - When `signupForm.get('email')?.invalid && signupForm.get('email')?.touched`: `<p class="err-email">Enter a valid email</p>`
   - When `signupForm.get('age')?.invalid && signupForm.get('age')?.touched`: `<p class="err-age">Must be at least 13</p>`
4. Disable `<button type="submit">` when `signupForm.invalid`.
5. On submit, set `enrolled = signal<string | null>(null)` to `signupForm.value.fullName + " enrolled!"` and reset the form (`signupForm.reset()`).
6. Show `@if (enrolled()) { <p class="success">{{ enrolled() }}</p> }`.
=== hint
Use `signupForm.get('email')?.invalid && signupForm.get('email')?.touched` in `@if (...)` to show errors only after the user touches a field.
=== starter
import { Component, signal } from "@angular/core";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form>
      <input name="fullName" type="text" placeholder="Full name" />
      <input name="email" type="email" placeholder="Email" />
      <input name="age" type="number" placeholder="Age" />
      <button type="submit">Enroll</button>
    </form>
  `,
})
export class AppComponent {
  enrolled = signal<string | null>(null);
}
=== solution
import { Component, signal } from "@angular/core";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="signupForm" (ngSubmit)="register()">
      <input name="fullName" type="text" formControlName="fullName" placeholder="Full name" />
      @if (signupForm.get('fullName')?.invalid && signupForm.get('fullName')?.touched) {
        <p class="err-name">Name must be 3+ chars</p>
      }
      <input name="email" type="email" formControlName="email" placeholder="Email" />
      @if (signupForm.get('email')?.invalid && signupForm.get('email')?.touched) {
        <p class="err-email">Enter a valid email</p>
      }
      <input name="age" type="number" formControlName="age" placeholder="Age" />
      @if (signupForm.get('age')?.invalid && signupForm.get('age')?.touched) {
        <p class="err-age">Must be at least 13</p>
      }
      <button type="submit" [disabled]="signupForm.invalid">Enroll</button>
    </form>
    @if (enrolled()) {
      <p class="success">{{ enrolled() }}</p>
    }
  `,
})
export class AppComponent {
  signupForm = new FormGroup({
    fullName: new FormControl("", [Validators.required, Validators.minLength(3)]),
    email: new FormControl("", [Validators.required, Validators.email]),
    age: new FormControl("", [Validators.required, Validators.min(13)]),
  });
  enrolled = signal<string | null>(null);

  register() {
    if (this.signupForm.valid) {
      this.enrolled.set(`${this.signupForm.value.fullName} enrolled!`);
      this.signupForm.reset();
    }
  }
}
=== tests
expr | Shows per-field errors when invalid values are typed | (await $type("input[name=fullName]", "Jo"), await $type("input[name=email]", "bad"), await $type("input[name=age]", "10"), $text(".err-name") === "Name must be 3+ chars" && $text(".err-email") === "Enter a valid email" && $text(".err-age") === "Must be at least 13" && $("button")?.disabled === true)
expr | Enrolls valid user and resets form | (await $type("input[name=fullName]", "Nadia"), await $type("input[name=email]", "nadia@school.edu"), await $type("input[name=age]", "19"), $("button")?.disabled === false && (await $submit("form"), $text(".success") === "Nadia enrolled!" && $("input[name=fullName]").value === ""))
