## The home page
```jsx
// app/page.jsx  →  shown at /
export default function Home() {
  return <h1>Moonlight Bakery</h1>;
}
```
A page is the **default export** of a `page.jsx` file inside `app/`.

## JSX in a page
```jsx
const shelves = [
  { id: 1, title: "Dune" },
  { id: 2, title: "Emma" },
];

function Footer() {
  return <footer>Open till 8pm</footer>;
}

export default function Home() {
  return (
    <main>
      <h1>{shelves.length} books</h1>
      <ul>
        {shelves.map((b) => (
          <li key={b.id}>{b.title}</li>
        ))}
      </ul>
      <Footer />
    </main>
  );
}
```
| Syntax | Use |
|---|---|
| `{value}` | Insert a JavaScript value |
| `list.map(...)` | One element per item |
| `key={item.id}` | Unique key on each list element |
| `<Footer />` | Use a helper component |

## Project folders
```text
app/          routes (page.jsx, layout.jsx, ...)
components/   reusable UI
lib/          data and helpers
public/       static files (images, icons)
```
Only `app/` creates URLs.

## Importing with @/
```jsx
// components/Badge.jsx
export default function Badge({ text }) {
  return <span>{text}</span>;
}

// app/page.jsx
import Badge from "@/components/Badge";
```
`@/` starts the path at the project root.
