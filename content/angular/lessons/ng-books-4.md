---
title: Step 4: Cart and Checkout Form
kind: theory_practice
xp: 20
---
=== theory
Let's complete **Cedar & Page** by adding a `/checkout` route with a validated `ReactiveFormsModule` order form that places the order, clears the cart, and shows a confirmation!
=== task
1. In `app/book.service.ts`, add `clearCart()` (`this.cart.set([])`).
2. In `app/app.routes.ts`, add `{ path: "checkout", component: CheckoutComponent }`.
3. In `app/app.component.ts`, add `<a routerLink="/checkout">Checkout</a>` to `<nav>`.
4. In `app/checkout.component.ts`:
   - Build `orderForm = new FormGroup({ name: new FormControl("", Validators.required), email: new FormControl("", [Validators.required, Validators.email]) })`.
   - Show `<p class="summary">Items: {{ bookService.cart().length }} · Total: {{ bookService.cartTotal() | currency:'USD' }}</p>`.
   - Render `[formGroup]="orderForm"` with `(ngSubmit)="placeOrder()"`, `formControlName="name"`, `formControlName="email"`, and `<button class="place" type="submit" [disabled]="orderForm.invalid || bookService.cart().length === 0">Place order</button>`.
   - Inside `placeOrder()`, set `confirmation = signal(\`Thanks, \${this.orderForm.value.name}! Order placed.\`)`, call `this.bookService.clearCart()`, and reset `orderForm`.
   - Show `@if (confirmation()) { <p class="confirmed">{{ confirmation() }}</p> }`.
=== hint
Notice `[disabled]="orderForm.invalid || bookService.cart().length === 0"` prevents placing an empty order!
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
import { CheckoutComponent } from "./checkout.component";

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
    <nav>
      <a routerLink="/">Catalog</a>
      <!-- Add Checkout link -->
    </nav>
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

==> app/checkout.component.ts <==
import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";
import { BookService } from "./book.service";

@Component({
  selector: "app-checkout",
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  template: `<h1>Checkout</h1>`,
})
export class CheckoutComponent {
  bookService = inject(BookService);
  confirmation = signal<string | null>(null);
}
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
import { CheckoutComponent } from "./checkout.component";

export const routes: Routes = [
  { path: "", component: CatalogComponent },
  { path: "books/:id", component: BookDetailComponent },
  { path: "checkout", component: CheckoutComponent },
];

==> app/app.component.ts <==
import { Component } from "@angular/core";
import { RouterOutlet, RouterLink } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav>
      <a routerLink="/">Catalog</a>
      <a routerLink="/checkout">Checkout</a>
    </nav>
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
  clearCart() { this.cart.set([]); }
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

==> app/checkout.component.ts <==
import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";
import { BookService } from "./book.service";

@Component({
  selector: "app-checkout",
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  template: `
    <h1>Checkout</h1>
    <p class="summary">Items: {{ bookService.cart().length }} · Total: {{ bookService.cartTotal() | currency:'USD' }}</p>
    <form [formGroup]="orderForm" (ngSubmit)="placeOrder()">
      <input name="name" type="text" formControlName="name" placeholder="Your name" />
      <input name="email" type="email" formControlName="email" placeholder="Email" />
      <button class="place" type="submit" [disabled]="orderForm.invalid || bookService.cart().length === 0">Place order</button>
    </form>
    @if (confirmation()) {
      <p class="confirmed">{{ confirmation() }}</p>
    }
  `,
})
export class CheckoutComponent {
  bookService = inject(BookService);
  confirmation = signal<string | null>(null);
  orderForm = new FormGroup({
    name: new FormControl("", Validators.required),
    email: new FormControl("", [Validators.required, Validators.email]),
  });

  placeOrder() {
    if (this.orderForm.valid && this.bookService.cart().length > 0) {
      this.confirmation.set(`Thanks, ${this.orderForm.value.name}! Order placed.`);
      this.bookService.clearCart();
      this.orderForm.reset();
    }
  }
}
=== tests
expr | Adding books and navigating to /checkout preserves cart | (await $click("app-book-card:first-child .add"), await $click("a[href='/checkout']"), $path() === "/checkout" && $text(".summary") === "Items: 1 · Total: $28.00")
expr | Empty cart keeps Place order disabled even with valid form | (await $click("a[href='/checkout']"), await $type("input[name=name]", "Leo"), await $type("input[name=email]", "leo@books.io"), $("button.place")?.disabled === true)
expr | Placing order shows confirmation and clears cart | (await $click("app-book-card:first-child .add"), await $click("a[href='/checkout']"), await $type("input[name=name]", "Leo"), await $type("input[name=email]", "leo@books.io"), await $submit("form"), $text(".confirmed") === "Thanks, Leo! Order placed." && $text(".summary") === "Items: 0 · Total: $0.00")
