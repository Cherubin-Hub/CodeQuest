---
title: Recap Challenge
kind: mastery
---
=== theory
Let's put events, `$event`, template reference variables, and keyboard handling together in a **Quick Search & Bookmark** bar!
=== task
Complete `AppComponent`:
1. Keep `query = ""` and `saved = ""`.
2. As the user types into `<input #searchBox type="text" />`, update `query` live using `(input)="onSearch($event)"`.
3. Pressing Enter (`(keydown.enter)`) or clicking `<button class="save">Save</button>` saves `searchBox.value.trim()` into `saved` and clears `searchBox.value = ""` and `query = ""`.
4. Render `<p class="live">Typing: {{ query }}</p>` and `<p class="saved">Saved: {{ saved || "none" }}</p>`.
=== hint
Use `(input)="onSearch($event)"` for live typing, `(keydown.enter)="save(searchBox)"` on the input, and `(click)="save(searchBox)"` on the button.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input #searchBox type="text" placeholder="Search topic" />
    <button class="save" type="button">Save</button>
    <p class="live">Typing: {{ query }}</p>
    <p class="saved">Saved: {{ saved || "none" }}</p>
  `,
})
export class AppComponent {
  query = "";
  saved = "";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input
      #searchBox
      type="text"
      (input)="onSearch($event)"
      (keydown.enter)="save(searchBox)"
      placeholder="Search topic"
    />
    <button class="save" type="button" (click)="save(searchBox)">Save</button>
    <p class="live">Typing: {{ query }}</p>
    <p class="saved">Saved: {{ saved || "none" }}</p>
  `,
})
export class AppComponent {
  query = "";
  saved = "";

  onSearch(event: Event) {
    this.query = (event.target as HTMLInputElement).value;
  }

  save(input: HTMLInputElement) {
    const val = input.value.trim();
    if (val) this.saved = val;
    input.value = "";
    this.query = "";
  }
}
=== tests
expr | Typing updates live query immediately | (await $type("input", "signals"), $text(".live") === "Typing: signals")
expr | Clicking Save stores the bookmark and clears input | (await $type("input", "routing"), await $click("button.save"), $text(".saved") === "Saved: routing" && $text(".live") === "Typing:" && $("input").value === "")
expr | Pressing Enter also saves the bookmark | (await $type("input", "pipes"), await $keydown("input", "Enter"), $text(".saved") === "Saved: pipes" && $("input").value === "")
