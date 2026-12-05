---
title: Pages and Routes
kind: theory_practice
---
=== theory
In the App Router, **folders become URLs**. Make a folder inside `app`, put a `page.jsx` in it, and you have a new route:

```text
app/
├── page.jsx            →  /
├── menu/
│   └── page.jsx        →  /menu
└── contact/
    └── page.jsx        →  /contact
```

The folder name is the URL segment, and the file must be called exactly `page.jsx` (or `.js`, `.tsx`). The component name inside does not matter, but the page must be the **default export**:

```jsx
// app/menu/page.jsx
export default function MenuPage() {
  return <h1>Today's Menu</h1>;
}
```

A folder **without** a `page.jsx` is not a route, so visiting its URL shows the 404 page. URLs that don't match any folder show it too.

To try it here, click **New file** and type the full path, such as `app/menu/page.jsx`. Then type a path in the Preview address bar to visit your page.
=== task
Willow Lane Library already has a home page. Add two more pages:

1. Create `app/hours/page.jsx`. It renders an `h1` with `Opening Hours` and a `p` with `Monday to Saturday, 9am to 6pm`.
2. Create `app/events/page.jsx`. It renders an `h1` with `Events`.
=== hint
Click **New file**, type `app/hours/page.jsx`, then write `export default function HoursPage() { ... }`.
=== starter
export default function Home() {
  return (
    <main>
      <h1>Willow Lane Library</h1>
      <p>Borrow up to 10 books at a time.</p>
    </main>
  );
}
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Willow Lane Library</h1>
      <p>Borrow up to 10 books at a time.</p>
    </main>
  );
}

==> app/hours/page.jsx <==
export default function HoursPage() {
  return (
    <main>
      <h1>Opening Hours</h1>
      <p>Monday to Saturday, 9am to 6pm</p>
    </main>
  );
}

==> app/events/page.jsx <==
export default function EventsPage() {
  return (
    <main>
      <h1>Events</h1>
    </main>
  );
}
=== tests
expr | /hours shows the Opening Hours heading | (await $visit("/hours"), $text("h1") === "Opening Hours")
expr | /hours shows the times | (await $visit("/hours"), $text("p") === "Monday to Saturday, 9am to 6pm")
expr | /events shows the Events heading | (await $visit("/events"), $text("h1") === "Events")
expr | The home page still works at / | $path() === "/" && $text("h1") === "Willow Lane Library"
