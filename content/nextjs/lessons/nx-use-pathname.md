---
title: Highlighting the Active Link with usePathname
kind: theory_practice
---
=== theory
A good menu shows visitors where they are. To do that, a component needs to know the **current URL path**, and `usePathname()` from `next/navigation` tells you exactly that:

| URL in the address bar | `usePathname()` returns |
|---|---|
| `localhost:3000/` | `"/"` |
| `localhost:3000/exhibits` | `"/exhibits"` |
| `localhost:3000/exhibits?room=2` | `"/exhibits"` (no query) |

Compare it with each link's `href` to mark the active one:

```jsx
// components/TrailMenu.jsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TrailMenu() {
  const pathname = usePathname();
  const isMap = pathname === "/map";
  return (
    <Link href="/map" className={isMap ? "active" : ""} aria-current={isMap ? "page" : undefined}>
      Trail map
    </Link>
  );
}
```

`className` lets your CSS style the active link, and `aria-current="page"` tells screen readers which page is open. Passing `undefined` leaves the attribute out completely.

Like every hook, `usePathname` needs a Client Component. Put the menu in the root layout and it stays on screen while the highlight follows you from page to page.
=== task
The City Museum menu lives in `components/NavLinks.jsx` and is shown by the root layout. Make it highlight the current page:

1. Make `components/NavLinks.jsx` a Client Component and read the path with `usePathname()` from `next/navigation`.
2. For each link, it's active when the path equals its `href` exactly.
3. The active link gets `className="active"` and `aria-current="page"`. Other links get an empty `className` (`""`) and no `aria-current` attribute (use `undefined`).

Keep the three links as they are: `/` (Home), `/exhibits` (Exhibits) and `/visit` (Plan a visit).
=== hint
Inside the `map`, write `const isActive = pathname === link.href;` and use `className={isActive ? "active" : ""}` and `aria-current={isActive ? "page" : undefined}` on the `Link`.
=== starter
==> components/NavLinks.jsx <==
import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/exhibits", label: "Exhibits" },
  { href: "/visit", label: "Plan a visit" },
];

export default function NavLinks() {
  return (
    <nav>
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

==> app/layout.jsx <==
import NavLinks from "@/components/NavLinks";

export const metadata = { title: "City Museum" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavLinks />
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>City Museum</h1>;
}

==> app/exhibits/page.jsx <==
export default function ExhibitsPage() {
  return <h1>Current Exhibits</h1>;
}

==> app/visit/page.jsx <==
export default function VisitPage() {
  return <h1>Plan Your Visit</h1>;
}
=== solution
==> components/NavLinks.jsx <==
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/exhibits", label: "Exhibits" },
  { href: "/visit", label: "Plan a visit" },
];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <nav>
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={isActive ? "active" : ""}
            aria-current={isActive ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

==> app/layout.jsx <==
import NavLinks from "@/components/NavLinks";

export const metadata = { title: "City Museum" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <NavLinks />
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>City Museum</h1>;
}

==> app/exhibits/page.jsx <==
export default function ExhibitsPage() {
  return <h1>Current Exhibits</h1>;
}

==> app/visit/page.jsx <==
export default function VisitPage() {
  return <h1>Plan Your Visit</h1>;
}
=== tests
expr | On / only the Home link is active | $$("nav a.active").length === 1 && $("nav a.active").getAttribute("href") === "/"
expr | After clicking Exhibits, that link is active with aria-current="page" | (await $click("nav a[href='/exhibits']"), $$("nav a.active").length === 1 && $("nav a[href='/exhibits']").className === "active" && $("nav a[href='/exhibits']").getAttribute("aria-current") === "page")
expr | Inactive links have no aria-current | (await $visit("/visit"), $$("nav a[aria-current]").length === 1 && !$("nav a[href='/']").hasAttribute("aria-current"))
expr | NavLinks is a Client Component | $isClient("components/NavLinks.jsx")
code | usePathname comes from next/navigation | /import\s*\{[^}]*usePathname[^}]*\}\s*from\s*["']next\/navigation["']/
