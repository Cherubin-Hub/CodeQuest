---
title: Error UI with error.jsx
kind: theory_practice
---
=== theory
Data sources fail: a database restarts, a service times out. If a page throws while rendering, you don't want the whole site to vanish. Put an `error.jsx` file in the route's folder and Next.js shows it **instead of that page**, while the layouts above it stay on screen.

`error.jsx` wraps the page in a React error boundary, and error boundaries only exist in the browser, so the file **must start with `"use client"`**:

```jsx
// app/orders/error.jsx
"use client";

export default function OrdersError({ error, reset }) {
  return (
    <div>
      <h2>We couldn't load your orders</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Retry</button>
    </div>
  );
}
```

It receives the thrown `error` and a `reset` function that clears the error and renders the segment again. (Recent Next.js versions also pass `retry()`, which re-fetches the data first; CodeQuest's preview provides `reset`.)

One safety detail: in development you see the real `error.message`, but in production Next.js replaces messages from Server Components with a generic one plus an `error.digest` id, so secrets in error text never reach visitors.
=== task
The adoption list at `/adopt` is down for maintenance, so its page throws. Create `app/adopt/error.jsx`:

1. Start the file with `"use client"`.
2. Default-export a component that receives `{ error, reset }` and renders an `h2` reading `Something went wrong`, a `<p className="message">` showing `error.message`, and a `button` reading `Try again` that calls `reset()` when clicked.
=== hint
`export default function AdoptError({ error, reset }) { return (<div><h2>Something went wrong</h2><p className="message">{error.message}</p><button onClick={() => reset()}>Try again</button></div>); }`
=== setup
==> lib/pets.js <==
export async function getAdoptablePets() {
  throw new Error("The adoption list is offline for maintenance.");
}
=== starter
==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Paws & Whiskers Shelter</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Find your new best friend</h1>
      <Link href="/adopt">See who is waiting for a home</Link>
    </main>
  );
}

==> app/adopt/page.jsx <==
import { getAdoptablePets } from "@/lib/pets";

export default async function AdoptPage() {
  const pets = await getAdoptablePets();

  return (
    <main>
      <h1>Ready for adoption</h1>
      <ul>
        {pets.map((pet) => (
          <li key={pet.id}>{pet.name}</li>
        ))}
      </ul>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Paws & Whiskers Shelter</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Find your new best friend</h1>
      <Link href="/adopt">See who is waiting for a home</Link>
    </main>
  );
}

==> app/adopt/page.jsx <==
import { getAdoptablePets } from "@/lib/pets";

export default async function AdoptPage() {
  const pets = await getAdoptablePets();

  return (
    <main>
      <h1>Ready for adoption</h1>
      <ul>
        {pets.map((pet) => (
          <li key={pet.id}>{pet.name}</li>
        ))}
      </ul>
    </main>
  );
}

==> app/adopt/error.jsx <==
"use client";

export default function AdoptError({ error, reset }) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p className="message">{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
=== tests
expr | /adopt shows the error UI instead of crashing | (await $click("a[href='/adopt']"), $text("h2") === "Something went wrong" && $text("button") === "Try again")
expr | The error message is displayed | (await $visit("/adopt"), $text(".message") === "The adoption list is offline for maintenance.")
expr | The root layout's header stays on screen | (await $visit("/adopt"), $text("header a") === "Paws & Whiskers Shelter")
expr | error.jsx is a Client Component | $isClient("app/adopt/error.jsx")
code | The button calls reset() | /reset\(\)/
