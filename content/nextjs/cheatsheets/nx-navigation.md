## Navigate from code
```jsx
"use client";
import { useRouter } from "next/navigation";

export default function NextStepButton() {
  const router = useRouter();
  return <button onClick={() => router.push("/checkout")}>Continue</button>;
}
```
| Method | Effect |
|---|---|
| `router.push(url)` | Go to `url`, add a history entry |
| `router.replace(url)` | Go to `url`, replace the current entry |
| `router.back()` | Previous page |
| `router.refresh()` | Re-render with fresh server data |

Import from `next/navigation`, never `next/router`.

## Current path
```jsx
"use client";
import { usePathname } from "next/navigation";

const pathname = usePathname();
const isActive = pathname === "/menu";
<Link href="/menu" aria-current={isActive ? "page" : undefined}>Menu</Link>
```
| URL | `usePathname()` |
|---|---|
| `/shop?sort=price` | `"/shop"` |
| `/` | `"/"` |

## Read and write the query string
```jsx
"use client";
import { useRouter, useSearchParams } from "next/navigation";

const router = useRouter();
const searchParams = useSearchParams();
const term = searchParams.get("q") ?? "";
router.replace(`/?q=${encodeURIComponent("blue tea")}`);
```
`get()` returns `null` when the key is missing. On prerendered pages, wrap the component in `<Suspense>`.

## Redirect on the server
```jsx
import { redirect } from "next/navigation";

export default function OldPage() {
  redirect("/new-page");
}
```
| Function | Status |
|---|---|
| `redirect(url)` | 307 (temporary) |
| `permanentRedirect(url)` | 308 (permanent) |

`redirect` throws, so code after it doesn't run. Keep it outside `try` blocks.

## Which tool?
| Situation | Use |
|---|---|
| A normal clickable link | `<Link>` |
| Navigate after a click or event | `useRouter()` |
| Highlight the active link | `usePathname()` |
| Filters and search in the URL | `useSearchParams()` + `router.replace()` |
| A moved page or missing permission | `redirect()` |
