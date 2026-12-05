## Reading a cookie
```jsx
import { cookies } from "next/headers";

export default async function Home() {
  const cookieStore = await cookies();
  const lang = cookieStore.get("lang")?.value ?? "en";
}
```
`cookies()` is async. `get()` returns `{ name, value }` or `undefined`.

## Cookie store methods
| Method | Does |
|---|---|
| `get("name")` | Returns `{ name, value }` or `undefined` |
| `has("name")` | `true` / `false` |
| `getAll()` | Array of all cookies |
| `set("name", "value", options)` | Saves a cookie (actions and route handlers only) |
| `delete("name")` | Removes a cookie (actions and route handlers only) |

## Setting a cookie in a Server Action
```js
"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function setTheme(formData) {
  const cookieStore = await cookies();
  cookieStore.set("theme", formData.get("theme"), { maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/");
}
```

| Option | Meaning |
|---|---|
| `maxAge` | Lifetime in seconds |
| `httpOnly: true` | Browser JavaScript can't read it |
| `path` | Where it's sent (default `/`) |

## Proxy
```js
// proxy.js (project root, next to app/)
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: "/account/:path*" };
```
Proxy was called Middleware before Next.js 16. Treat it as a quick first check; still verify users in pages and actions.

## Matchers
| Matcher | Runs on |
|---|---|
| `"/account"` | Only `/account` |
| `"/account/:path*"` | `/account` and everything below |
| `["/a/:path*", "/b"]` | Several paths |

## Environment variables
```bash
# .env.local (keep it out of Git)
WEATHER_API_KEY=abc123
NEXT_PUBLIC_APP_NAME=Cloudwatch
```
```js
process.env.WEATHER_API_KEY
```

| Name | Server | Browser |
|---|---|---|
| `WEATHER_API_KEY` | Yes | `undefined` |
| `NEXT_PUBLIC_APP_NAME` | Yes | Yes (public!) |
