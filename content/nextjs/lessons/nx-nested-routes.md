---
title: Nested Routes
kind: theory_practice
---
=== theory
Folders can go inside folders, and the URL follows the same path. Each folder adds one **segment** to the address:

```text
app/
└── bikes/
    ├── page.jsx            →  /bikes
    └── mountain/
        └── page.jsx        →  /bikes/mountain
```

Each level needs its own `page.jsx` if you want that address to show something. If `app/bikes/page.jsx` were missing, `/bikes/mountain` would still work, but `/bikes` would show the 404 page.

```jsx
// app/bikes/mountain/page.jsx
export default function MountainBikes() {
  return <h1>Mountain Bikes</h1>;
}
```

Nesting keeps related pages together, and it makes your URLs easy to read: someone looking at `/bikes/mountain` can guess what the page is about.
=== task
Spoke & Pedal Bike Rentals has a `/bikes` page. Add two pages under it:

1. Create `app/bikes/electric/page.jsx` with an `h1` that says `Electric Bikes` and a `ul` with three `li` items: `City Glide`, `Hill Climber`, `Long Ranger`.
2. Create `app/bikes/kids/page.jsx` with an `h1` that says `Bikes for Kids`.
=== hint
The folder path is the URL: `app/bikes/electric/page.jsx` is shown at `/bikes/electric`.
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Spoke & Pedal</h1>
      <p>Rent a bike by the hour or the day.</p>
    </main>
  );
}

==> app/bikes/page.jsx <==
export default function BikesPage() {
  return (
    <main>
      <h1>All Bikes</h1>
      <p>Choose a category: electric or kids.</p>
    </main>
  );
}
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Spoke & Pedal</h1>
      <p>Rent a bike by the hour or the day.</p>
    </main>
  );
}

==> app/bikes/page.jsx <==
export default function BikesPage() {
  return (
    <main>
      <h1>All Bikes</h1>
      <p>Choose a category: electric or kids.</p>
    </main>
  );
}

==> app/bikes/electric/page.jsx <==
export default function ElectricBikes() {
  return (
    <main>
      <h1>Electric Bikes</h1>
      <ul>
        <li>City Glide</li>
        <li>Hill Climber</li>
        <li>Long Ranger</li>
      </ul>
    </main>
  );
}

==> app/bikes/kids/page.jsx <==
export default function KidsBikes() {
  return (
    <main>
      <h1>Bikes for Kids</h1>
    </main>
  );
}
=== tests
expr | /bikes/electric shows its heading | (await $visit("/bikes/electric"), $text("h1") === "Electric Bikes")
expr | /bikes/electric lists three bikes | (await $visit("/bikes/electric"), $$("li").map((li) => li.textContent).join(",") === "City Glide,Hill Climber,Long Ranger")
expr | /bikes/kids shows its heading | (await $visit("/bikes/kids"), $text("h1") === "Bikes for Kids")
expr | /bikes still shows All Bikes | (await $visit("/bikes"), $text("h1") === "All Bikes")
