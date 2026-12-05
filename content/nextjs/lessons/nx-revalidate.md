---
title: Updating the Page with revalidatePath
kind: theory_practice
---
=== theory
Logging is nice, but usually an action **changes data**: it adds a review, saves an order, deletes a task. Afterwards the page should show the new data. That's what `revalidatePath` from `next/cache` is for.

```js
// app/actions.js
"use server";
import { revalidatePath } from "next/cache";
import { addSighting } from "@/lib/birds";

export async function reportBird(formData) {
  const species = String(formData.get("species") ?? "").trim();
  if (!species) return;
  await addSighting(species);
  revalidatePath("/");
}
```

`revalidatePath("/")` tells Next.js: "the data shown at `/` is out of date". Next.js throws away its saved copy of that page, renders it again on the server with fresh data, and sends the result back with the action's response. The visitor sees the new item appear, with no page reload and no client-side state.

Without it, the data is saved, but the visitor keeps looking at the old list until they reload the page.

Pass the path of the page that displays the changed data. If your list lives at `/guestbook`, call `revalidatePath("/guestbook")`. In this lesson, `lib/books.js` plays the role of a database.
=== task
Readers at Willow Lane Library can suggest books. Finish `app/actions.js`:

1. Export an async `suggestBook(formData)` action that reads the `title` field and trims it.
2. If the title is empty, return without doing anything.
3. Otherwise, call `await addBook(title)` (from `@/lib/books`) and then `revalidatePath("/")` (from `next/cache`).

The page and form in `app/page.jsx` are ready and already use `suggestBook`.
=== hint
Import with `import { revalidatePath } from "next/cache";` and call `revalidatePath("/");` after `await addBook(title);`.
=== setup
==> lib/books.js <==
const books = [
  { id: 1, title: "The Lighthouse Keeper's Garden" },
  { id: 2, title: "Maps of Forgotten Rivers" },
  { id: 3, title: "A Year of Small Soups" },
];

export async function getBooks() {
  return books;
}

export async function addBook(title) {
  books.push({ id: books.length + 1, title });
}
=== starter
==> app/actions.js <==
"use server";
import { addBook } from "@/lib/books";

export async function suggestBook(formData) {
  // Read and trim the title, add the book, then revalidate "/"
}

==> app/page.jsx <==
import { getBooks } from "@/lib/books";
import { suggestBook } from "./actions";

export default async function Home() {
  const books = await getBooks();
  return (
    <main>
      <h1>Suggested Books</h1>
      <ul>
        {books.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
      <form action={suggestBook}>
        <input name="title" placeholder="Book title" />
        <button type="submit">Suggest</button>
      </form>
    </main>
  );
}
=== solution
==> app/actions.js <==
"use server";
import { revalidatePath } from "next/cache";
import { addBook } from "@/lib/books";

export async function suggestBook(formData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  await addBook(title);
  revalidatePath("/");
}

==> app/page.jsx <==
import { getBooks } from "@/lib/books";
import { suggestBook } from "./actions";

export default async function Home() {
  const books = await getBooks();
  return (
    <main>
      <h1>Suggested Books</h1>
      <ul>
        {books.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
      </ul>
      <form action={suggestBook}>
        <input name="title" placeholder="Book title" />
        <button type="submit">Suggest</button>
      </form>
    </main>
  );
}
=== tests
expr | A suggested book appears at the end of the list | (await $type("input[name=title]", "The Clockmaker's Cat"), await $submit("form"), $$("li").length === 4 && $text("li:last-child") === "The Clockmaker's Cat")
expr | The title is trimmed | (await $type("input[name=title]", "   Moonlit Orchards  "), await $submit("form"), $text("li:last-child") === "Moonlit Orchards")
expr | An empty title adds nothing | (await $type("input[name=title]", "   "), await $submit("form"), $$("li").length === 3)
code | The action calls revalidatePath("/") | /revalidatePath\(\s*["']\/["']\s*\)/
