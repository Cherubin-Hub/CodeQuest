## Folders are URLs
```text
app/page.jsx                  →  /
app/about/page.jsx            →  /about
app/shop/plants/page.jsx      →  /shop/plants
```
A folder needs its own `page.jsx` to be a route. Anything else shows the 404 page.

## Link
```jsx
import Link from "next/link";

<nav>
  <Link href="/">Home</Link>
  <Link href="/menu">Menu</Link>
</nav>
```
| Tag | Use for |
|---|---|
| `<Link>` | Pages inside your app (no full reload) |
| `<a>` | Other websites |

## Dynamic segment
```jsx
// app/pets/[slug]/page.jsx  →  /pets/biscuit
export default async function PetPage({ params }) {
  const { slug } = await params;
  const pet = await getPet(slug);
  if (!pet) return <h1>Pet not found</h1>;
  return <h1>{pet.name}</h1>;
}
```
`params` is a Promise: make the page `async` and `await` it.

## Catch-all segments
| Folder | Matches | `params` |
|---|---|---|
| `docs/[id]` | `/docs/a` | `{ id: "a" }` |
| `docs/[...parts]` | `/docs/a`, `/docs/a/b` | `{ parts: ["a", "b"] }` |
| `docs/[[...parts]]` | `/docs`, `/docs/a`, `/docs/a/b` | `{}` or `{ parts: [...] }` |

## Route groups and private folders
```text
app/(shop)/cart/page.jsx      →  /cart
app/_components/Card.jsx      →  not a route
```
| Folder | Effect |
|---|---|
| `(name)` | Left out of the URL, groups related routes |
| `_name` | Ignored by the router, for colocated files |
