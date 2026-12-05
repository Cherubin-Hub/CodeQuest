---
title: Navigating from Code with useRouter
kind: theory_practice
---
=== theory
`<Link>` is perfect when the user clicks a link. But sometimes you want to move to another page **from your own code**: after a button click, when a timer ends, or once a choice is made.

For that, Next.js gives Client Components the `useRouter` hook from `next/navigation`:

```jsx
// components/StartTourButton.jsx
"use client";
import { useRouter } from "next/navigation";

export default function StartTourButton() {
  const router = useRouter();
  return <button onClick={() => router.push("/tour/step-1")}>Start the tour</button>;
}
```

The router object has a few handy methods:

| Method | What it does |
|---|---|
| `router.push("/path")` | Go to a page and add it to the history |
| `router.replace("/path")` | Go to a page, replacing the current history entry |
| `router.back()` | Go back one page, like the browser's back button |
| `router.refresh()` | Re-render the current page with fresh server data |

Because it's a hook used with click handlers, `useRouter` only works in files that start with `"use client"`. Watch the import: it's `next/navigation`. The old `next/router` belongs to the Pages Router and doesn't work in the `app` folder.

Rule of thumb: use `<Link>` for ordinary links, and `useRouter` when navigation happens as a result of code.
=== task
Pedal & Go rents out bikes. Make the two buttons work:

1. In `components/RentButton.jsx`, turn the file into a Client Component, get the router with `useRouter()` from `next/navigation`, and make the **Rent this bike** button call `router.push("/rentals/confirm")` when clicked.
2. In `components/BackButton.jsx`, also a Client Component, make the **Go back** button call `router.back()` when clicked.

Both pages already exist: the home page at `/` and the confirm page at `/rentals/confirm`.
=== hint
Start each file with `"use client";`, then inside the component write `const router = useRouter();` and add `onClick={() => router.push("/rentals/confirm")}` (or `router.back()`) to the button.
=== starter
==> components/RentButton.jsx <==
// Make this a Client Component and navigate with useRouter

export default function RentButton() {
  return <button>Rent this bike</button>;
}

==> components/BackButton.jsx <==
// Make this a Client Component and go back with useRouter

export default function BackButton() {
  return <button>Go back</button>;
}

==> app/page.jsx <==
import RentButton from "@/components/RentButton";

export default function Home() {
  return (
    <main>
      <h1>Pedal & Go</h1>
      <p>City cruiser: 12 euros per day.</p>
      <RentButton />
    </main>
  );
}

==> app/rentals/confirm/page.jsx <==
import BackButton from "@/components/BackButton";

export default function ConfirmPage() {
  return (
    <main>
      <h1>Confirm your rental</h1>
      <p>Pick up your bike at the Riverside station.</p>
      <BackButton />
    </main>
  );
}
=== solution
==> components/RentButton.jsx <==
"use client";
import { useRouter } from "next/navigation";

export default function RentButton() {
  const router = useRouter();
  return <button onClick={() => router.push("/rentals/confirm")}>Rent this bike</button>;
}

==> components/BackButton.jsx <==
"use client";
import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();
  return <button onClick={() => router.back()}>Go back</button>;
}

==> app/page.jsx <==
import RentButton from "@/components/RentButton";

export default function Home() {
  return (
    <main>
      <h1>Pedal & Go</h1>
      <p>City cruiser: 12 euros per day.</p>
      <RentButton />
    </main>
  );
}

==> app/rentals/confirm/page.jsx <==
import BackButton from "@/components/BackButton";

export default function ConfirmPage() {
  return (
    <main>
      <h1>Confirm your rental</h1>
      <p>Pick up your bike at the Riverside station.</p>
      <BackButton />
    </main>
  );
}
=== tests
expr | Clicking Rent this bike opens /rentals/confirm | (await $click("button"), $path() === "/rentals/confirm" && $text("h1") === "Confirm your rental")
expr | Go back returns to the home page | (await $click("button"), await $click("button"), $path() === "/" && $text("h1") === "Pedal & Go")
expr | Both buttons are Client Components | $isClient("components/RentButton.jsx") && $isClient("components/BackButton.jsx")
code | useRouter is imported from next/navigation | /import\s*\{\s*useRouter\s*\}\s*from\s*["']next\/navigation["']/
