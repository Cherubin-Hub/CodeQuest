## Root layout
```jsx
// app/layout.jsx  (required in a real project)
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>Starlight Cinema</header>
        {children}
      </body>
    </html>
  );
}
```
Only the root layout renders `<html>` and `<body>`.

## Nested layout
```jsx
// app/shop/layout.jsx  wraps /shop and everything below it
export default function ShopLayout({ children }) {
  return (
    <div className="shop">
      <aside>Categories</aside>
      {children}
    </div>
  );
}
```
Layouts nest (root → shop → page) and stay in place while you move between their pages.

## Static metadata
```jsx
// app/layout.jsx
export const metadata = {
  title: { template: "%s | Lumen Studio", default: "Lumen Studio" },
  description: "Photography and prints.",
};

// app/gallery/page.jsx  →  "Gallery | Lumen Studio"
export const metadata = { title: "Gallery" };
```
| Title option | Meaning |
|---|---|
| `"Gallery"` | Plain title (fills a parent template) |
| `template` | Pattern for child pages, `%s` = their title |
| `default` | Used when a child sets no title |
| `absolute` | Ignores any parent template |

## generateMetadata
```jsx
// app/boats/[slug]/page.jsx
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const boat = await getBoat(slug);
  return { title: boat ? boat.name : "Boat not found" };
}
```
Export `metadata` **or** `generateMetadata`, not both.

## Not found
```jsx
import { notFound } from "next/navigation";

if (!book) notFound();   // stops rendering, 404 status
```
```jsx
// app/not-found.jsx  also used for unmatched URLs
export default function NotFound() {
  return <h1>That page wandered off</h1>;
}
```
