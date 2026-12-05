## Special files
| File | Purpose |
|---|---|
| `page.jsx` | A page at that URL |
| `layout.jsx` | Wraps pages below it |
| `not-found.jsx` | Shown after `notFound()` |
| `loading.jsx` | Shown while a page loads |
| `error.jsx` | Shown when a page throws (`"use client"`) |
| `route.js` | API endpoint (`GET`, `POST`, ...) |
| `proxy.js` | Runs before matching routes (project root) |

## Title template
```jsx
// app/layout.jsx
export const metadata = {
  title: { template: "%s | Riverlight Festival", default: "Riverlight Festival" },
};
```

## Dynamic page with metadata
```jsx
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  return { title: artist ? artist.name : "Not found" };
}

export default async function ArtistPage({ params }) {
  const { slug } = await params;
  const artist = await getArtist(slug);
  if (!artist) notFound();
}
```

## Filtering with searchParams
```jsx
export default async function Home({ searchParams }) {
  const { day } = await searchParams;
}
```
```jsx
<Link href="/?day=friday">Friday</Link>
```

## useActionState form
```jsx
"use client";
import { useActionState } from "react";

const [state, formAction] = useActionState(signGuestbook, { error: null });
<form action={formAction}>...</form>
```
```js
export async function signGuestbook(prevState, formData) {
  if (!formData.get("name")) return { error: "Please enter your name." };
  revalidatePath("/");
  return { error: null };
}
```

## Login and logout
```js
export async function login(formData) {
  if (formData.get("code") !== process.env.STAFF_CODE) redirect("/login?error=1");
  (await cookies()).set("staff", formData.get("name"), { httpOnly: true });
  redirect("/dashboard");
}
```

## Where code runs
| Code | Runs on |
|---|---|
| Server Components, actions, route handlers, proxy | Server |
| `"use client"` components | Browser (after a first render on the server) |
