---
title: Recap Challenge
kind: mastery
---
=== theory
Let's put `input()`, `output()`, `model()`, and parent-child coordination together in a **Star Rating & Review** widget!
=== task
Build `StarRatingComponent` and wire it into `AppComponent`:
1. In `app/star-rating.component.ts`:
   - Add `rating = model(0)`.
   - Render 5 buttons (`@for (star of [1, 2, 3, 4, 5]; track star)`) with class `star` and `[class.filled]="star <= rating()"`, clicking sets `rating.set(star)`.
2. In `app/app.component.ts`:
   - Keep `score = signal(0)` and `comment = signal("")` and `submitted = signal<{ score: number; comment: string } | null>(null)`.
   - Bind `<app-star-rating [(rating)]="score" />` and `<p class="score">Rating: {{ score() }}/5</p>`.
   - Add an `<input #noteInput type="text" placeholder="Short review" />` and `<button class="send" (click)="submitReview(noteInput)">Submit</button>`.
   - When `submitted()` is set (`@if (submitted(); as review)` or `@if (submitted())`), render `<p class="saved">{{ submitted()!.score }}/5 — {{ submitted()!.comment }}</p>`.
=== hint
Notice `submitted()!` (non-null assertion) or a helper/method reads cleanly inside `@if (submitted()) { ... }`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { StarRatingComponent } from "./star-rating.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StarRatingComponent],
  template: `
    <app-star-rating />
    <p class="score">Rating: {{ score() }}/5</p>
    <input #noteInput type="text" placeholder="Short review" />
    <button class="send">Submit</button>
  `,
})
export class AppComponent {
  score = signal(0);
  submitted = signal<{ score: number; comment: string } | null>(null);
}

==> app/star-rating.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-star-rating",
  standalone: true,
  template: `
    <!-- Render 5 star buttons -->
  `,
})
export class StarRatingComponent {}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { StarRatingComponent } from "./star-rating.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [StarRatingComponent],
  template: `
    <app-star-rating [(rating)]="score" />
    <p class="score">Rating: {{ score() }}/5</p>
    <input #noteInput type="text" placeholder="Short review" />
    <button class="send" (click)="submitReview(noteInput)">Submit</button>
    @if (submitted()) {
      <p class="saved">{{ submitted()!.score }}/5 — {{ submitted()!.comment }}</p>
    }
  `,
})
export class AppComponent {
  score = signal(0);
  submitted = signal<{ score: number; comment: string } | null>(null);

  submitReview(input: HTMLInputElement) {
    const comment = input.value.trim();
    if (!this.score() || !comment) return;
    this.submitted.set({ score: this.score(), comment });
    input.value = "";
  }
}

==> app/star-rating.component.ts <==
import { Component, model } from "@angular/core";

@Component({
  selector: "app-star-rating",
  standalone: true,
  template: `
    @for (star of [1, 2, 3, 4, 5]; track star) {
      <button class="star" [class.filled]="star <= rating()" (click)="rating.set(star)">
        ★
      </button>
    }
  `,
})
export class StarRatingComponent {
  rating = model(0);
}
=== tests
expr | Renders 5 star buttons starting at Rating: 0/5 | $$("app-star-rating .star").length === 5 && $text(".score") === "Rating: 0/5"
expr | Clicking 4th star fills 4 stars and updates parent score | (await $click("app-star-rating .star:nth-child(4)"), $$("app-star-rating .star.filled").length === 4 && $text(".score") === "Rating: 4/5")
expr | Submitting review displays saved rating and comment | (await $type("input", "Super clear!"), await $click("app-star-rating .star:nth-child(5)"), await $click("button.send"), $text(".saved") === "5/5 — Super clear!")
