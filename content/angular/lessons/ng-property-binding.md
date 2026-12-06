---
title: Property Binding
kind: theory_practice
---
=== theory
Interpolation (`{{ }}`) always turns values into strings. When you want to set a real **DOM property** — such as `disabled`, `hidden`, `src`, or `value` — wrap the property name in square brackets `[ ]`:

```html
<button [disabled]="isLocked">Submit</button>
<img [src]="avatarUrl" [alt]="userName" />
<input [value]="defaultQuery" />
```

Why not `disabled="{{ isLocked }}"`? Because in HTML, `disabled="false"` is still a non-empty string, so the browser keeps the button disabled! Property binding `[disabled]="false"` passes the real boolean `false`.
=== task
Update the template in `AppComponent`:
1. Bind the `<img>` element's `src` to `logoUrl` and `alt` to `logoAlt` using `[src]` and `[alt]`.
2. Bind the `<button>`'s `disabled` property to `isSaving` using `[disabled]`.
3. Keep the `<p>` bound with `[hidden]="hideNote"`.
=== hint
Write `<img [src]="logoUrl" [alt]="logoAlt" />`, `<button [disabled]="isSaving">Save</button>`, and `<p [hidden]="hideNote">Draft saved</p>`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <img />
    <button>Save</button>
    <p>Draft saved</p>
  `,
})
export class AppComponent {
  logoUrl = "https://angular.dev/assets/images/press-kit/angular_wordmark_gradient.png";
  logoAlt = "Angular logo";
  isSaving = true;
  hideNote = true;
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <img [src]="logoUrl" [alt]="logoAlt" />
    <button [disabled]="isSaving">Save</button>
    <p [hidden]="hideNote">Draft saved</p>
  `,
})
export class AppComponent {
  logoUrl = "https://angular.dev/assets/images/press-kit/angular_wordmark_gradient.png";
  logoAlt = "Angular logo";
  isSaving = true;
  hideNote = true;
}
=== tests
code | Uses [src] and [alt] property bindings | /\[src\]\s*=\s*["']logoUrl["'][\s\S]*\[alt\]\s*=\s*["']logoAlt["']/
code | Uses [disabled] binding | /\[disabled\]\s*=\s*["']isSaving["']/
expr | Image src and alt are bound | $("img")?.getAttribute("src") === $instance().logoUrl && $("img")?.getAttribute("alt") === "Angular logo"
expr | Button is disabled | $("button")?.disabled === true
expr | Paragraph is hidden | $("p")?.hidden === true
