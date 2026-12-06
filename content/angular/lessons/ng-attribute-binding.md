---
title: Attribute, Class, and Style Binding
kind: theory_practice
---
=== theory
Angular extends `[ ]` binding with special prefixes for CSS classes, inline styles, and HTML attributes:

- **Class binding**: `[class.active]="isSelected"` adds or removes the `active` class.
- **Style binding**: `[style.color]="accent"` or `[style.fontSize.px]="size"` sets inline styles.
- **Attribute binding**: `[attr.aria-label]="label"` sets an HTML attribute (useful for accessibility attributes and `colspan`, which have no DOM property).

```html
<div
  class="pill"
  [class.highlighted]="isFeatured"
  [style.backgroundColor]="bg"
  [attr.aria-label]="description"
>
  Featured
</div>
```
=== task
Update the `<div class="badge">` in `AppComponent`:
1. Toggle the `active` class with `[class.active]="isActive"`.
2. Set the inline `backgroundColor` style to `badgeColor` with `[style.backgroundColor]="badgeColor"`.
3. Set the `aria-label` attribute to `ariaText` with `[attr.aria-label]="ariaText"`.
=== hint
Add `[class.active]="isActive"`, `[style.backgroundColor]="badgeColor"`, and `[attr.aria-label]="ariaText"` on `<div class="badge">`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="badge">Pro Member</div>
  `,
})
export class AppComponent {
  isActive = true;
  badgeColor = "#c3002f";
  ariaText = "Pro Member badge";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div
      class="badge"
      [class.active]="isActive"
      [style.backgroundColor]="badgeColor"
      [attr.aria-label]="ariaText"
    >
      Pro Member
    </div>
  `,
})
export class AppComponent {
  isActive = true;
  badgeColor = "#c3002f";
  ariaText = "Pro Member badge";
}
=== tests
code | Uses [class.active] binding | /\[class\.active\]\s*=\s*["']isActive["']/
code | Uses [style.backgroundColor] binding | /\[style\.backgroundColor\]\s*=\s*["']badgeColor["']/
code | Uses [attr.aria-label] binding | /\[attr\.aria-label\]\s*=\s*["']ariaText["']/
expr | Badge has the active class | $(".badge")?.classList.contains("active") === true
expr | Badge has backgroundColor and aria-label | !!$(".badge")?.style.backgroundColor && $(".badge")?.getAttribute("aria-label") === "Pro Member badge"
