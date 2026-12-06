---
title: Modern output() Function
kind: theory_practice
---
=== theory
Just like `input()` replaces `@Input()`, Angular's **`output()`** function replaces `@Output() ... = new EventEmitter()` with cleaner, less verbose code:

```ts
import { Component, output } from "@angular/core";

@Component({
  selector: "app-pager",
  standalone: true,
  template: `<button (click)="pageChange.emit(2)">Page 2</button>`,
})
export class PagerComponent {
  pageChange = output<number>();
}
```

From the parent's point of view, `(pageChange)="..."` works identically!
=== task
Build a quick-reply chip component using `output()`:
1. In `app/reply-bar.component.ts`, import `output` from `"@angular/core"`, define `picked = output<string>()`, and render three buttons (`"Yes"`, `"No"`, `"Later"`) that each call `picked.emit(...)`.
2. In `app/app.component.ts`, listen to `(picked)="lastReply.set($event)"` on `<app-reply-bar>` and display `<p class="reply">Reply: {{ lastReply() }}</p>`.
=== hint
Write `<button (click)="picked.emit('Yes')">Yes</button>` inside `ReplyBarComponent`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ReplyBarComponent } from "./reply-bar.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReplyBarComponent],
  template: `
    <app-reply-bar />
    <p class="reply">Reply: {{ lastReply() }}</p>
  `,
})
export class AppComponent {
  lastReply = signal("none");
}

==> app/reply-bar.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-reply-bar",
  standalone: true,
  template: `
    <button class="yes">Yes</button>
    <button class="no">No</button>
    <button class="later">Later</button>
  `,
})
export class ReplyBarComponent {}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ReplyBarComponent } from "./reply-bar.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ReplyBarComponent],
  template: `
    <app-reply-bar (picked)="lastReply.set($event)" />
    <p class="reply">Reply: {{ lastReply() }}</p>
  `,
})
export class AppComponent {
  lastReply = signal("none");
}

==> app/reply-bar.component.ts <==
import { Component, output } from "@angular/core";

@Component({
  selector: "app-reply-bar",
  standalone: true,
  template: `
    <button class="yes" (click)="picked.emit('Yes')">Yes</button>
    <button class="no" (click)="picked.emit('No')">No</button>
    <button class="later" (click)="picked.emit('Later')">Later</button>
  `,
})
export class ReplyBarComponent {
  picked = output<string>();
}
=== tests
code | Uses output() function | /output\s*</
expr | Starts at Reply: none | $text(".reply") === "Reply: none"
expr | Clicking Later updates parent signal | (await $click(".later"), $text(".reply") === "Reply: Later")
expr | Clicking Yes updates parent signal | (await $click(".yes"), $text(".reply") === "Reply: Yes")
