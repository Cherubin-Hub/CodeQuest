---
title: Step 1: Book Service and Catalog
kind: theory_practice
xp: 15
---
=== theory
Welcome to your second Angular project! Over four steps you'll build **Cedar & Page**, an online bookstore:

1. A shared `BookService` holding the catalog and cart signals
2. Reusable `<app-book-card>` components with `CurrencyPipe`
3. Routing to `/books/:id` plus a live search filter
4. A cart summary and validated `ReactiveFormsModule` checkout form

Let's start with Step 1: setting up `BookService` and listing all books on the catalog page.
=== task
1. In `app/book.service.ts`, complete `BookService` (`@Injectable({ providedIn: "root" })`) with `getBooks()` returning `this.books` and `getBook(id: string)` returning the matching book or `null`.
2. In `app/catalog.component.ts`, inject `BookService`, read `books = this.bookService.getBooks()`, and render `<h1>Cedar &amp; Page</h1>` with `<ul class="books">` showing `<li>{{ book.title }} by {{ book.author }}</li>` for each book.
=== hint
Use `this.books.find((b) => b.id === id) ?? null` in `getBook(id: string)`.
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
}

==> app/catalog.component.ts <==
import { Component, inject } from "@angular/core";
import { BookService } from "./book.service";

@Component({
  selector: "app-catalog",
  standalone: true,
  template: `
    <h1>Cedar &amp; Page</h1>
    <ul class="books"></ul>
  `,
})
export class CatalogComponent {}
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

==> app/catalog.component.ts <==
import { Component, inject } from "@angular/core";
import { BookService } from "./book.service";

@Component({
  selector: "app-catalog",
  standalone: true,
  template: `
    <h1>Cedar &amp; Page</h1>
    <ul class="books">
      @for (book of books; track book.id) {
        <li>{{ book.title }} by {{ book.author }}</li>
      }
    </ul>
  `,
})
export class CatalogComponent {
  private bookService = inject(BookService);
  books = this.bookService.getBooks();
}
=== tests
expr | Renders heading Cedar & Page | $text("h1") === "Cedar & Page"
expr | Lists all 3 books from BookService | $$("ul.books li").length === 3 && $text("li:first-child") === "Clean TypeScript by L. Park" && $text("li:last-child") === "Reactive UI by S. Patel"
