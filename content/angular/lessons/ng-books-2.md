---
title: Step 2: Book Card and Pipes
kind: theory_practice
xp: 15
---
=== theory
Let's extract each book row into its own `<app-book-card>` component with `CurrencyPipe` and an `add` output event, and keep a `cart = signal<Book[]>([])` inside `BookService`!
=== task
1. In `app/book.service.ts`, add `cart = signal<Book[]>([])`, `addToCart(book: Book)`, and `cartTotal = computed(() => this.cart().reduce((s, b) => s + b.price, 0))`.
2. In `app/book-card.component.ts`, create `BookCardComponent` (`selector: "app-book-card"`, importing `CurrencyPipe`):
   - `book = input.required<Book>()`
   - `added = output<Book>()`
   - Render `<h3>{{ book().title }}</h3>`, `<p class="author">{{ book().author }}</p>`, `<p class="price">{{ book().price | currency:'USD' }}</p>`, and `<button class="add" (click)="added.emit(book())">Add</button>`.
3. In `app/catalog.component.ts`, render `<app-book-card [book]="book" (added)="bookService.addToCart($event)" />` for each book, and show `<p class="cart-info">Cart: {{ bookService.cart().length }} ({{ bookService.cartTotal() | currency:'USD' }})</p>`.
=== hint
Remember to import `CurrencyPipe` in both `BookCardComponent` and `CatalogComponent` (since both templates use `| currency:'USD'`).
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { CatalogComponent } from "./catalog.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CatalogComponent],
  template: `<app-catalog />`,
})
export class AppComponent {}

==> app/book.service.ts <==
import { Injectable } from "@angular/core";

export type Book = { id: string; title: string; author: string; price: number };

@Injectable({ providedIn: "root" })
export class BookService {
  private books: Book[] = [
    { id: "1", title: "Clean TypeScript", author: "L. Park", price: 28 },
    { id: "2", title: "Angular Patterns", author: "M. Reyes", price: 34 },
    { id: "3", title: "Reactive UI", author: "S. Patel", price: 24 },
  ];

  getBooks() {
    return this.books;
  }

  getBook(id: string) {
    return this.books.find((b) => b.id === id) ?? null;
  }
}

==> app/book-card.component.ts <==
import { Component, input, output } from "@angular/core";
import { Book } from "./book.service";

@Component({
  selector: "app-book-card",
  standalone: true,
  imports: [],
  template: `<div class="card"></div>`,
})
export class BookCardComponent {
  book = input.required<Book>();
  added = output<Book>();
}

==> app/catalog.component.ts <==
import { Component, inject } from "@angular/core";
import { BookService } from "./book.service";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [],
  template: `
    <h1>Cedar &amp; Page</h1>
    <p class="cart-info">Cart: 0 ($0.00)</p>
  `,
})
export class CatalogComponent {
  bookService = inject(BookService);
  books = this.bookService.getBooks();
}
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { CatalogComponent } from "./catalog.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CatalogComponent],
  template: `<app-catalog />`,
})
export class AppComponent {}

==> app/book.service.ts <==
import { Injectable, signal, computed } from "@angular/core";

export type Book = { id: string; title: string; author: string; price: number };

@Injectable({ providedIn: "root" })
export class BookService {
  private books: Book[] = [
    { id: "1", title: "Clean TypeScript", author: "L. Park", price: 28 },
    { id: "2", title: "Angular Patterns", author: "M. Reyes", price: 34 },
    { id: "3", title: "Reactive UI", author: "S. Patel", price: 24 },
  ];

  cart = signal<Book[]>([]);
  cartTotal = computed(() => this.cart().reduce((sum, b) => sum + b.price, 0));

  getBooks() {
    return this.books;
  }

  getBook(id: string) {
    return this.books.find((b) => b.id === id) ?? null;
  }

  addToCart(book: Book) {
    this.cart.update((list) => [...list, book]);
  }
}

==> app/book-card.component.ts <==
import { Component, input, output } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { Book } from "./book.service";

@Component({
  selector: "app-book-card",
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <div class="card">
      <h3>{{ book().title }}</h3>
      <p class="author">{{ book().author }}</p>
      <p class="price">{{ book().price | currency:'USD' }}</p>
      <button class="add" (click)="added.emit(book())">Add</button>
    </div>
  `,
})
export class BookCardComponent {
  book = input.required<Book>();
  added = output<Book>();
}

==> app/catalog.component.ts <==
import { Component, inject } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { BookService } from "./book.service";
import { BookCardComponent } from "./book-card.component";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [CurrencyPipe, BookCardComponent],
  template: `
    <h1>Cedar &amp; Page</h1>
    <p class="cart-info">Cart: {{ bookService.cart().length }} ({{ bookService.cartTotal() | currency:'USD' }})</p>
    <div class="grid">
      @for (book of books; track book.id) {
        <app-book-card [book]="book" (added)="bookService.addToCart($event)" />
      }
    </div>
  `,
})
export class CatalogComponent {
  bookService = inject(BookService);
  books = this.bookService.getBooks();
}
=== tests
expr | Renders 3 book cards with currency prices | $$("app-book-card").length === 3 && $text("app-book-card:first-child .price") === "$28.00"
expr | Clicking Add updates cart count and total | (await $click("app-book-card:first-child .add"), await $click("app-book-card:nth-child(2) .add"), $text(".cart-info") === "Cart: 2 ($62.00)")
