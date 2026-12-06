---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to combine `@if`, `@for`, `@empty`, and `@switch` in a **Notification Inbox**!

Users should be able to filter notifications, mark all as read, and see tailored badges based on each notification's type.
=== task
Complete `AppComponent`:
1. Show a `<p class="unread">Unread: {{ unreadCount() }}</p>` where `unreadCount()` returns the count of items with `!n.read`.
2. Add `<button class="mark-all" (click)="markAllRead()">Mark all read</button>` and `<button class="toggle-filter" (click)="onlyUnread = !onlyUnread">{{ onlyUnread ? "Show all" : "Unread only" }}</button>`.
3. Render `<ul class="inbox">` looping over `visibleItems()` with `@for (item of visibleItems(); track item.id)`:
   - Inside each `<li>`, use `@switch (item.kind)` to show `<span class="tag">[ALERT]</span>` for `"alert"` and `<span class="tag">[INFO]</span>` for `@default`.
   - Show `{{ item.text }}` inside `<span class="msg">{{ item.text }}</span>`.
   - If `!item.read` (`@if (!item.read)`), render `<span class="dot">NEW</span>`.
4. Add `@empty { <li class="empty">Inbox is clear!</li> }`.
=== hint
Implement `visibleItems()` as `this.onlyUnread ? this.items.filter((i) => !i.read) : this.items` and `markAllRead()` to mark every item's `read = true`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="unread">Unread: {{ unreadCount() }}</p>
    <button class="mark-all" (click)="markAllRead()">Mark all read</button>
    <button class="toggle-filter" (click)="onlyUnread = !onlyUnread">
      {{ onlyUnread ? "Show all" : "Unread only" }}
    </button>
    <ul class="inbox">
      <!-- Render visibleItems() with @for, @switch, @if, and @empty -->
    </ul>
  `,
})
export class AppComponent {
  onlyUnread = false;
  items = [
    { id: 1, kind: "alert", text: "Server CPU high", read: false },
    { id: 2, kind: "info", text: "Weekly digest ready", read: true },
    { id: 3, kind: "alert", text: "Build failed", read: false },
  ];

  unreadCount() {
    return this.items.filter((i) => !i.read).length;
  }

  visibleItems() {
    return this.onlyUnread ? this.items.filter((i) => !i.read) : this.items;
  }

  markAllRead() {
    this.items = this.items.map((i) => ({ ...i, read: true }));
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="unread">Unread: {{ unreadCount() }}</p>
    <button class="mark-all" (click)="markAllRead()">Mark all read</button>
    <button class="toggle-filter" (click)="onlyUnread = !onlyUnread">
      {{ onlyUnread ? "Show all" : "Unread only" }}
    </button>
    <ul class="inbox">
      @for (item of visibleItems(); track item.id) {
        <li>
          @switch (item.kind) {
            @case ("alert") {
              <span class="tag">[ALERT]</span>
            }
            @default {
              <span class="tag">[INFO]</span>
            }
          }
          <span class="msg">{{ item.text }}</span>
          @if (!item.read) {
            <span class="dot">NEW</span>
          }
        </li>
      } @empty {
        <li class="empty">Inbox is clear!</li>
      }
    </ul>
  `,
})
export class AppComponent {
  onlyUnread = false;
  items = [
    { id: 1, kind: "alert", text: "Server CPU high", read: false },
    { id: 2, kind: "info", text: "Weekly digest ready", read: true },
    { id: 3, kind: "alert", text: "Build failed", read: false },
  ];

  unreadCount() {
    return this.items.filter((i) => !i.read).length;
  }

  visibleItems() {
    return this.onlyUnread ? this.items.filter((i) => !i.read) : this.items;
  }

  markAllRead() {
    this.items = this.items.map((i) => ({ ...i, read: true }));
  }
}
=== tests
expr | Shows 3 items and 2 unread initially | $$("ul.inbox li").length === 3 && $text(".unread") === "Unread: 2" && $$(".dot").length === 2
expr | Uses [ALERT] and [INFO] tags | $text("li:first-child .tag") === "[ALERT]" && $text("li:nth-child(2) .tag") === "[INFO]"
expr | Filtering to Unread only shows 2 items | (await $click(".toggle-filter"), $$("ul.inbox li").length === 2)
expr | Mark all read + Unread only triggers @empty | (await $click(".toggle-filter"), await $click(".mark-all"), $text(".unread") === "Unread: 0" && $text("li.empty") === "Inbox is clear!")
