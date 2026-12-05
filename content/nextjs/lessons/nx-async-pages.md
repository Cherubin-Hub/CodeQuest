---
title: Async Pages
kind: theory_practice
---
=== theory
In the App Router, fetching data doesn't need special functions or effects. A page is a Server Component, so it can be an `async` function that **awaits its data and returns JSX**. Next.js waits for the promise, then sends finished HTML.

A typical pair is a **list page** and a **detail page**, both reading from the same data module:

```jsx
// app/games/[id]/page.jsx
import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";

export default async function GamePage({ params }) {
  const { id } = await params;
  const game = await getGame(id);
  if (!game) notFound();

  return <h1>{game.title}</h1>;
}
```

Notice there are two `await`s: one for `params` (a Promise in Next.js 16) and one for the data. No `useEffect`, no loading flags, no API route in between. In a real app, `getGame` might query a database with an ORM or call `fetch`; the page code looks the same.

The list page links to each detail page with `next/link`, so moving between them is a fast client-side navigation.
=== task
Build the Riverside Library catalogue using `getBooks()` and `getBook(id)` from `@/lib/books`:

1. `app/page.jsx`: make it `async`, await `getBooks()`, and render a `ul` with one `li` per book containing a `Link` to `/books/<id>` whose text is the book title.
2. Create `app/books/[id]/page.jsx`: await `params`, load the book with `getBook(id)`, and call `notFound()` when it's missing. Render an `h1` with the title and `<p className="author">by <author></p>`, for example `by Ines Calder`.
=== hint
The detail page starts with `const { id } = await params;` then `const book = await getBook(id);`. Import `notFound` from `next/navigation`.
=== setup
==> lib/books.js <==
const books = [
  { id: "1", title: "The Lighthouse Keeper's Atlas", author: "Ines Calder" },
  { id: "2", title: "Gardens Under Glass", author: "Tobias Wren" },
  { id: "3", title: "A Short History of Kites", author: "Priya Natarajan" },
  { id: "4", title: "Night Trains of the North", author: "Olle Berg" },
];

export async function getBooks() {
  return books;
}

export async function getBook(id) {
  return books.find((book) => book.id === id) ?? null;
}
=== starter
import Link from "next/link";
import { getBooks } from "@/lib/books";

export default function Home() {
  // Load the books here

  return (
    <main>
      <h1>Riverside Library</h1>
      {/* One li with a Link per book */}
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";
import { getBooks } from "@/lib/books";

export default async function Home() {
  const books = await getBooks();

  return (
    <main>
      <h1>Riverside Library</h1>
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            <Link href={"/books/" + book.id}>{book.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/books/[id]/page.jsx <==
import { notFound } from "next/navigation";
import { getBook } from "@/lib/books";

export default async function BookPage({ params }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();

  return (
    <main>
      <h1>{book.title}</h1>
      <p className="author">by {book.author}</p>
    </main>
  );
}
=== tests
expr | The home page links to all 4 books | $$("li a").length === 4 && $text("li a") === "The Lighthouse Keeper's Atlas"
expr | Clicking a book opens its page | (await $click("a[href='/books/2']"), $path() === "/books/2" && $text("h1") === "Gardens Under Glass")
expr | The detail page shows the author | (await $visit("/books/3"), $text(".author") === "by Priya Natarajan")
expr | An unknown book shows the 404 page | (await $visit("/books/99"), $text().includes("This page could not be found"))
code | The detail page awaits params | /await\s+params/
