---
title: Form Submission with (ngSubmit)
kind: theory_practice
---
=== theory
When using `FormsModule`, wrap your inputs in a `<form>` and listen to **`(ngSubmit)`** instead of `(submit)`:

```html
<form (ngSubmit)="save()">
  <input name="email" [(ngModel)]="email" required />
  <button type="submit" [disabled]="!email.trim()">Subscribe</button>
</form>
```

Angular automatically prevents the browser's full-page reload on `(ngSubmit)` and runs your `save()` method cleanly!
=== task
Finish the newsletter form in `AppComponent`:
1. Bind `(ngSubmit)="subscribe()"` on `<form>`.
2. Disable the submit `<button>` when `!email.trim()` or `!agreed` (`[disabled]="!email.trim() || !agreed"`).
3. Inside `subscribe()`, set `this.savedEmail = this.email.trim()`, then clear `this.email = ""` and `this.agreed = false`.
4. Render `@if (savedEmail) { <p class="ok">Subscribed: {{ savedEmail }}</p> }`.
=== hint
Wire `(ngSubmit)="subscribe()"` on the `<form>` and `[disabled]="!email.trim() || !agreed"` on `<button type="submit">`.
=== starter
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FormsModule],
  template: `
    <form>
      <input name="email" type="email" [(ngModel)]="email" placeholder="Email" />
      <label><input name="agreed" type="checkbox" [(ngModel)]="agreed" /> Agree</label>
      <button type="submit">Subscribe</button>
    </form>
  `,
})
export class AppComponent {
  email = "";
  agreed = false;
  savedEmail = "";

  subscribe() {}
}
=== solution
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="subscribe()">
      <input name="email" type="email" [(ngModel)]="email" placeholder="Email" />
      <label><input name="agreed" type="checkbox" [(ngModel)]="agreed" /> Agree</label>
      <button type="submit" [disabled]="!email.trim() || !agreed">Subscribe</button>
    </form>
    @if (savedEmail) {
      <p class="ok">Subscribed: {{ savedEmail }}</p>
    }
  `,
})
export class AppComponent {
  email = "";
  agreed = false;
  savedEmail = "";

  subscribe() {
    this.savedEmail = this.email.trim();
    this.email = "";
    this.agreed = false;
  }
}
=== tests
code | Uses (ngSubmit) | /\(ngSubmit\)/
expr | Submit button starts disabled | $("button")?.disabled === true
expr | Filling email and checking Agree enables submit and saves on submit | (await $type("input[name=email]", "ada@dev.io"), await $click("input[name=agreed]"), $("button")?.disabled === false && (await $submit("form"), $text(".ok") === "Subscribed: ada@dev.io" && $("input[name=email]").value === ""))
