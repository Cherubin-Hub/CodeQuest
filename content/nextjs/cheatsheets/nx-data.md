## Async pages
```jsx
// app/books/[id]/page.jsx
import { notFound } from "next/navigation";
import { getBook } from "@/lib/books";

export default async function BookPage({ params }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();
  return <h1>{book.title}</h1>;
}
```
No effects, no loading flags: await the data, return JSX.

## searchParams
```jsx
// app/page.jsx  ->  /?level=easy
export default async function Home({ searchParams }) {
  const { level } = await searchParams;
  const trails = await getTrails();
  const shown = level ? trails.filter((t) => t.level === level) : trails;
  // ...
}
```
```jsx
<Link href="/?level=easy">Easy</Link>
```
| URL | `await searchParams` |
|---|---|
| `/` | `{}` |
| `/?level=easy` | `{ level: "easy" }` |
| `/?tag=a&tag=b` | `{ tag: ["a", "b"] }` |

## loading.jsx
```text
app/
  forecast/
    loading.jsx
    page.jsx
```
```jsx
export default function Loading() {
  return <p>Checking the skies...</p>;
}
```
Shown instantly while the page in the same folder (or below) loads. Layouts stay visible.

## error.jsx
```jsx
"use client";

export default function Error({ error, reset }) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```
Must be a Client Component. Replaces the page (not the layouts above it) when rendering throws. In production, server error messages are hidden.

## Parallel requests
```jsx
const [club, fixtures] = await Promise.all([getClub(), getFixtures()]);
```
| Style | Time taken |
|---|---|
| `await a(); await b();` | a + b |
| `await Promise.all([a(), b()])` | the slower of a and b |
