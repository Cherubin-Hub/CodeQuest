---
title: Interactive Quiz App
kind: mastery
xp: 25
gems: 5
---
=== theory
Build an **Interactive Angular Quiz** from scratch!

You'll use `signal()` for tracking the current question index and score, `@for` for answer options, `@if` / `@else` to switch between the question view and the results summary, and a restart button.
=== task
Complete `AppComponent`:
1. Show `<h1>Angular Quiz</h1>`.
2. When `finished()` (`currentIndex() >= questions.length`) is false:
   - Render `<p class="progress">Question {{ currentIndex() + 1 }} of {{ questions.length }}</p>`
   - Render `<h2 class="prompt">{{ currentQuestion().prompt }}</h2>`
   - Loop over `currentQuestion().choices` with `@for (choice of currentQuestion().choices; track choice; let i = $index)` and render `<button class="choice" (click)="answer(i)">{{ choice }}</button>`.
3. `answer(index: number)` increments `score` if `index === this.currentQuestion().correct`, then advances `currentIndex` by 1.
4. When `finished()` is true:
   - Render `<p class="result">Score: {{ score() }} / {{ questions.length }}</p>`
   - Render `<button class="restart" (click)="restart()">Try again</button>` which resets `currentIndex` and `score` to `0`.
=== hint
Use `currentQuestion = computed(() => this.questions[this.currentIndex()])` and `finished = computed(() => this.currentIndex() >= this.questions.length)`.
=== starter
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Angular Quiz</h1>
    <!-- Render question or result screen -->
  `,
})
export class AppComponent {
  questions = [
    { prompt: "Which decorator defines a component?", choices: ["@Pipe", "@Component", "@Injectable"], correct: 1 },
    { prompt: "How do you read a signal?", choices: ["count()", "count.value", "@count"], correct: 0 },
    { prompt: "Which directive handles navigation links?", choices: ["routerLink", "ngModel", "formGroup"], correct: 0 },
  ];
  currentIndex = signal(0);
  score = signal(0);
}
=== solution
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Angular Quiz</h1>
    @if (!finished()) {
      <p class="progress">Question {{ currentIndex() + 1 }} of {{ questions.length }}</p>
      <h2 class="prompt">{{ currentQuestion().prompt }}</h2>
      <div class="choices">
        @for (choice of currentQuestion().choices; track choice; let i = $index) {
          <button class="choice" (click)="answer(i)">{{ choice }}</button>
        }
      </div>
    } @else {
      <p class="result">Score: {{ score() }} / {{ questions.length }}</p>
      <button class="restart" (click)="restart()">Try again</button>
    }
  `,
})
export class AppComponent {
  questions = [
    { prompt: "Which decorator defines a component?", choices: ["@Pipe", "@Component", "@Injectable"], correct: 1 },
    { prompt: "How do you read a signal?", choices: ["count()", "count.value", "@count"], correct: 0 },
    { prompt: "Which directive handles navigation links?", choices: ["routerLink", "ngModel", "formGroup"], correct: 0 },
  ];
  currentIndex = signal(0);
  score = signal(0);
  currentQuestion = computed(() => this.questions[this.currentIndex()]);
  finished = computed(() => this.currentIndex() >= this.questions.length);

  answer(index: number) {
    if (index === this.currentQuestion().correct) {
      this.score.update((s) => s + 1);
    }
    this.currentIndex.update((i) => i + 1);
  }

  restart() {
    this.currentIndex.set(0);
    this.score.set(0);
  }
}
=== tests
expr | Starts on Question 1 of 3 | $text(".progress") === "Question 1 of 3" && $text(".prompt") === "Which decorator defines a component?" && $$(".choice").length === 3
expr | Answering all 3 questions shows final score and restarts cleanly | (await $click(".choice:nth-child(2)"), await $click(".choice:nth-child(1)"), await $click(".choice:nth-child(2)"), $text(".result") === "Score: 2 / 3" && (await $click(".restart"), $text(".progress") === "Question 1 of 3"))
