---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's put everything from **Templates and Binding** together by building a developer profile card!

You'll combine interpolation, a helper method, property binding, class binding, style binding, and attribute binding in one clean component.
=== task
Complete `AppComponent` to render a profile card:
1. Add properties: `name = "Samira Chen"`, `role = "Frontend Engineer"`, `avatar = "https://example.com/samira.png"`, `online = true`, `accent = "#0f766e"`, `projects = 14`, `stars = 32`.
2. Add a method `summary()` that returns `"14 projects · 32 stars"` using `this.projects` and `this.stars`.
3. In the template:
   - `<div class="card" [class.online]="online" [style.borderColor]="accent">`
   - `<img [src]="avatar" [alt]="name" />`
   - `<h1>{{ name }}</h1>`
   - `<p class="role">{{ role }}</p>`
   - `<p class="stats">{{ summary() }}</p>`
   - `<button [disabled]="!online" [attr.aria-label]="'Message ' + name">Message</button>`
=== hint
Notice that `[disabled]="!online"` disables the button when the user is offline, and stays enabled when `online` is `true`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="card">
      <img />
      <h1></h1>
      <p class="role"></p>
      <p class="stats"></p>
      <button>Message</button>
    </div>
  `,
  styles: [`
    .card { border: 2px solid #ccc; padding: 16px; border-radius: 12px; }
    .card.online { background: #f0fdfa; }
  `],
})
export class AppComponent {
  name = "Samira Chen";
  role = "Frontend Engineer";
  avatar = "https://example.com/samira.png";
  online = true;
  accent = "#0f766e";
  projects = 14;
  stars = 32;
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="card" [class.online]="online" [style.borderColor]="accent">
      <img [src]="avatar" [alt]="name" />
      <h1>{{ name }}</h1>
      <p class="role">{{ role }}</p>
      <p class="stats">{{ summary() }}</p>
      <button [disabled]="!online" [attr.aria-label]="'Message ' + name">Message</button>
    </div>
  `,
  styles: [`
    .card { border: 2px solid #ccc; padding: 16px; border-radius: 12px; }
    .card.online { background: #f0fdfa; }
  `],
})
export class AppComponent {
  name = "Samira Chen";
  role = "Frontend Engineer";
  avatar = "https://example.com/samira.png";
  online = true;
  accent = "#0f766e";
  projects = 14;
  stars = 32;

  summary() {
    return `${this.projects} projects · ${this.stars} stars`;
  }
}
=== tests
expr | Card has online class and borderColor style | $(".card")?.classList.contains("online") === true && !!$(".card")?.style.borderColor
expr | Avatar has src and alt | $("img")?.getAttribute("src") === "https://example.com/samira.png" && $("img")?.getAttribute("alt") === "Samira Chen"
expr | Name, role, and summary render | $text("h1") === "Samira Chen" && $text(".role") === "Frontend Engineer" && $text(".stats") === "14 projects · 32 stars"
expr | Message button is enabled with aria-label | $("button")?.disabled === false && $("button")?.getAttribute("aria-label") === "Message Samira Chen"
code | Uses [class.online] and [style.borderColor] | /\[class\.online\][\s\S]*\[style\.borderColor\]/
