---
title: Conditional Blocks with @if
kind: theory_practice
---
=== theory
Modern Angular templates use built-in `@if` and `@else` blocks to show or hide parts of the page:

```html
@if (isLoggedIn) {
  <p>Welcome back, Explorer!</p>
} @else {
  <p>Please sign in to continue.</p>
}
```

Unlike hiding with CSS, `@if` completely removes the hidden branch from the DOM when its condition is falsy — and no extra imports are required!
=== task
Build a spoiler toggle in `AppComponent`:
1. Start with `revealed = false`.
2. Add a `toggle()` method that flips `this.revealed = !this.revealed`.
3. Render a `<button (click)="toggle()">{{ revealed ? "Hide" : "Reveal" }}</button>`.
4. Use `@if (revealed) { ... } @else { ... }` to show `<p class="secret">The cake is a lie!</p>` when `revealed` is true, and `<p class="locked">Spoiler hidden</p>` otherwise.
=== hint
Put `<p class="secret">The cake is a lie!</p>` inside `@if (revealed) { ... }` and `<p class="locked">Spoiler hidden</p>` inside `@else { ... }`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button (click)="toggle()">{{ revealed ? "Hide" : "Reveal" }}</button>
    <!-- Add @if / @else here -->
  `,
})
export class AppComponent {
  revealed = false;

  toggle() {
    this.revealed = !this.revealed;
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <button (click)="toggle()">{{ revealed ? "Hide" : "Reveal" }}</button>
    @if (revealed) {
      <p class="secret">The cake is a lie!</p>
    } @else {
      <p class="locked">Spoiler hidden</p>
    }
  `,
})
export class AppComponent {
  revealed = false;

  toggle() {
    this.revealed = !this.revealed;
  }
}
=== tests
code | Uses @if and @else | /@if\s*\([\s\S]*@else/
expr | Starts hidden with Spoiler hidden | $(".secret") === null && $text(".locked") === "Spoiler hidden"
expr | Clicking Reveal shows the secret and hides locked | (await $click("button"), $text(".secret") === "The cake is a lie!" && $(".locked") === null && $text("button") === "Hide")
