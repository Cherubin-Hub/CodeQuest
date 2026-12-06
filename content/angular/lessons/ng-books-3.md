---
title: Step 3: Book Detail Route and Search
kind: theory_practice
xp: 15
---
=== theory
Let's wire up Angular Router so shoppers can search the catalog, click a book title to open `/books/:id`, and jump back to `/` anytime.
=== task
1. In `app/app.routes.ts`, register `""` (`CatalogComponent`) and `"books/:id"` (`BookDetailComponent`).
2. In `app/catalog.component.ts`:
   - Add `query = signal("")` and `filteredBooks = computed(() => ...)` filtering by `title.toLowerCase().includes(q)` using `FormsModule` (`[(ngModel)]="query"`).
   - Add `<a [routerLink]="['/books', book.id]">Details</a>` inside `BookCardComponent` (or in `CatalogComponent`) — specifically inside `BookCardComponent`, import `RouterLink` and add `<a class="details" [routerLink]="['/books', book().id]">Details</a>`.
3. In `app/book-detail.component.ts`:
   - Inject `ActivatedRoute` and `BookService`.
   - Look up `book = this.bookService.getBook(this.route.snapshot.paramMap.get("id") || "")`.
   - If `book` exists, show `<h1>{{ book.title }}</h1>`, `<p class="author">By {{ book.author }}</p>`, `<p class="price">{{ book.price | currency:'USD' }}</p>`, and `<button class="add" (click)="bookService.addToCart(book)">Add to cart</button>`. Otherwise show `<h1>Book not found</h1>`.
=== hint
Notice `[(ngModel)]="query"` works directly with `query = signal("")` when `FormsModule` is imported!
=== starter
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { CatalogComponent } from "./catalog.component";
import { BookDetailComponent } from "./book-detail.component";

export const routes: Routes = [
  { path: "", component: CatalogComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet, RouterLink } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav><a routerLink="/">Catalog</a></nav>
    <router-outlet></router-outlet>
  `,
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

  getBooks() { return this.books; }
  getBook(id: string) { return this.books.find((b) => b.id === id) ?? null; }
  addToCart(book: Book) { this.cart.update((list) => [...list, book]); }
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
import { Component, inject, signal, computed } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { BookService } from "./book.service";
import { BookCardComponent } from "./book-card.component";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [CurrencyPipe, FormsModule, BookCardComponent],
  template: `
    <h1>Cedar &amp; Page</h1>
    <p class="cart-info">Cart: {{ bookService.cart().length }} ({{ bookService.cartTotal() | currency:'USD' }})</p>
    <input class="search" type="text" [(ngModel)]="query" placeholder="Search books" />
    <div class="grid">
      @for (book of bookService.getBooks(); track book.id) {
        <app-book-card [book]="book" (added)="bookService.addToCart($event)" />
      }
    </div>
  `,
})
export class CatalogComponent {
  bookService = inject(BookService);
  query = signal("");
}

==> app/book-detail.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-book-detail",
  standalone: true,
  template: `<h1>Book Detail</h1>`,
})
export class BookDetailComponent {}
=== solution
==> main.ts <==
import { bootstrapApplication } from "@angular/platform-browser";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app/app.component";
import { routes } from "./app/app.routes";

bootstrapApplication(AppComponent, { providers: [provideRouter(routes)] });

==> app/app.routes.ts <==
import { Routes } from "@angular/router";
import { CatalogComponent } from "./catalog.component";
import { BookDetailComponent } from "./book-detail.component";

export const routes: Routes = [
  { path: "", component: CatalogComponent },
  { path: "books/:id", component: BookDetailComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet, RouterLink } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav><a routerLink="/">Catalog</a></nav>
    <router-outlet></router-outlet>
  `,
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

  getBooks() { return this.books; }
  getBook(id: string) { return this.books.find((b) => b.id === id) ?? null; }
  addToCart(book: Book) { this.cart.update((list) => [...list, book]); }
}

==> app/book-card.component.ts <==
import { Component, input, output } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { Book } from "./book.service";

@Component({
  selector: "app-book-card",
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <div class="card">
      <h3>{{ book().title }}</h3>
      <p class="author">{{ book().author }}</p>
      <p class="price">{{ book().price | currency:'USD' }}</p>
      <a class="details" [routerLink]="['/books', book().id]">Details</a>
      <button class="add" (click)="added.emit(book())">Add</button>
    </div>
  `,
})
export class BookCardComponent {
  book = input.required<Book>();
  added = output<Book>();
}

==> app/catalog.component.ts <==
import { Component, inject, signal, computed } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { BookService } from "./book.service";
import { BookCardComponent } from "./book-card.component";

@Component({
  selector: "app-catalog",
  standalone: true,
  imports: [CurrencyPipe, FormsModule, BookCardComponent],
  template: `
    <h1>Cedar &amp; Page</h1>
    <p class="cart-info">Cart: {{ bookService.cart().length }} ({{ bookService.cartTotal() | currency:'USD' }})</p>
    <input class="search" type="text" [(ngModel)]="query" placeholder="Search books" />
    <div class="grid">
      @for (book of filteredBooks(); track book.id) {
        <app-book-card [book]="book" (added)="bookService.addToCart($event)" />
      }
    </div>
  `,
})
export class CatalogComponent {
  bookService = inject(BookService);
  query = signal("");
  filteredBooks = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.bookService.getBooks().filter((b) => b.title.toLowerCase().includes(q)) : this.bookService.getBooks();
  });
}

==> app/book-detail.component.ts <==
import { Component, inject } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { BookService } from "./book.service";

@Component({
  selector: "app-book-detail",
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    @if (book) {
      <h1>{{ book.title }}</h1>
      <p class="author">By {{ book.author }}</p>
      <p class="price">{{ book.price | currency:'USD' }}</p>
      <button class="add" (click)="bookService.addToCart(book)">Add to cart</button>
    } @else {
      <h1>Book not found</h1>
    }
  `,
})
export class BookDetailComponent {
  private route = inject(ActivatedRoute);
  bookService = inject(BookService);
  book = this.bookService.getBook(this.route.snapshot.paramMap.get("id") || "");
}
=== tests
expr | Typing in search filters the catalog | (await $type(".search", "angular"), $$("app-book-card").length === 1 && $text("app-book-card h3") === "Angular Patterns")
expr | Clicking Details opens /books/2 with author and price | (await $click("a[href='/books/2']"), $path() === "/books/2" && $text("h1") === "Angular Patterns" && $text(".author") === "By M. Reyes" && $text(".price") === "$34.00")
expr | Unknown book id shows Book not found | (await $visit("/books/99"), $text("h1") === "Book not found")
