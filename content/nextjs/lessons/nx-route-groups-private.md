---
title: Route Groups and Private Folders
kind: theory_practice
---
=== theory
Two special folder names help you organize `app/` without changing your URLs.

**Route groups**: a folder name in parentheses is left out of the URL. Use it to keep related pages together (later you'll see groups can also share a layout):

```text
app/(visit)/tickets/page.jsx     →  /tickets
app/(visit)/map/page.jsx         →  /map
```

**Private folders**: a folder that starts with an underscore is ignored by the router, along with everything inside it. It's a handy spot for components that belong to one part of the app:

```text
app/_components/Banner.jsx       →  never a route
```

```jsx
// app/(visit)/tickets/page.jsx
import Banner from "@/app/_components/Banner";
```

Be careful not to create two pages with the same URL, such as `app/(visit)/map/page.jsx` and `app/map/page.jsx`. Next.js reports that as an error.
=== task
Harbor Museum wants its visitor pages grouped together.

1. Create `app/_components/Banner.jsx`. Its default export `Banner` returns `<p className="banner">Free entry on Sundays</p>`.
2. Create `app/(visit)/tickets/page.jsx` with an `h1` that says `Tickets`, followed by `<Banner />`.
3. Create `app/(visit)/directions/page.jsx` with an `h1` that says `Getting Here`, followed by `<Banner />`.

Import the banner with `@/app/_components/Banner`.
=== hint
The group folder's name includes the parentheses: click **New file** and type `app/(visit)/tickets/page.jsx`.
=== starter
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Harbor Museum</h1>
      <nav>
        <Link href="/tickets">Tickets</Link>
        <Link href="/directions">Getting Here</Link>
      </nav>
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Harbor Museum</h1>
      <nav>
        <Link href="/tickets">Tickets</Link>
        <Link href="/directions">Getting Here</Link>
      </nav>
    </main>
  );
}

==> app/_components/Banner.jsx <==
export default function Banner() {
  return <p className="banner">Free entry on Sundays</p>;
}

==> app/(visit)/tickets/page.jsx <==
import Banner from "@/app/_components/Banner";

export default function TicketsPage() {
  return (
    <main>
      <h1>Tickets</h1>
      <Banner />
    </main>
  );
}

==> app/(visit)/directions/page.jsx <==
import Banner from "@/app/_components/Banner";

export default function DirectionsPage() {
  return (
    <main>
      <h1>Getting Here</h1>
      <Banner />
    </main>
  );
}
=== tests
expr | The pages live in the (visit) group | typeof $exports("app/(visit)/tickets/page.jsx").default === "function" && typeof $exports("app/(visit)/directions/page.jsx").default === "function"
expr | /tickets shows the heading and banner | (await $click("a[href='/tickets']"), $path() === "/tickets" && $text("h1") === "Tickets" && $text("h1 + .banner") === "Free entry on Sundays")
expr | /directions shows the heading and banner | (await $visit("/directions"), $text("h1") === "Getting Here" && $text(".banner") === "Free entry on Sundays")
expr | Banner lives in app/_components | typeof $exports("app/_components/Banner.jsx").default === "function"
