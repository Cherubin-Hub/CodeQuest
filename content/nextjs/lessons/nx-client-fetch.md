---
title: Fetching Your API from the Client
kind: theory_practice
---
=== theory
A Server Component can read data straight from its source, so it never needs to call your own API. Route handlers shine when **browser code** needs data, for example a widget that loads after the page appears or refreshes when the user clicks.

In a Client Component you call `fetch("/api/...")` inside `useEffect`, the React hook for work that happens after rendering. Keep two pieces of state: the data and whether it is still loading.

```jsx
// components/TideTable.jsx
"use client";
import { useEffect, useState } from "react";

export default function TideTable() {
  const [tides, setTides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tides")
      .then((res) => res.json())
      .then((data) => {
        setTides(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Checking the tides...</p>;
  return <ul>{tides.map((t) => <li key={t.time}>{t.time}</li>)}</ul>;
}
```

The empty `[]` means the effect runs once, after the first render. A relative URL like `/api/tides` goes to your own app.
=== task
The roastery's `GET /api/roasts` endpoint is done. Make `components/RoastList.jsx` use it:

1. Inside the `useEffect`, call `fetch("/api/roasts")`, read the body with `res.json()`, then call `setRoasts(data)` and `setLoading(false)`.
2. Keep showing `<p>Loading roasts...</p>` while `loading` is true (already written).
3. When loaded, the component renders a `<ul>` with one `<li>` per roast showing its `name` (already written).
=== hint
`fetch("/api/roasts").then((res) => res.json()).then((data) => { setRoasts(data); setLoading(false); });`
=== setup
==> lib/roasts.js <==
export const roasts = [
  { id: "ember", name: "Morning Ember", origin: "Colombia" },
  { id: "velvet", name: "Velvet Peak", origin: "Kenya" },
  { id: "harbor", name: "Harbor Dark", origin: "Sumatra" },
];
=== starter
==> app/page.jsx <==
import RoastList from "@/components/RoastList";

export default function Home() {
  return (
    <main>
      <h1>Copper Kettle Roasters</h1>
      <RoastList />
    </main>
  );
}

==> app/api/roasts/route.js <==
import { NextResponse } from "next/server";
import { roasts } from "@/lib/roasts";

export async function GET() {
  return NextResponse.json(roasts);
}

==> components/RoastList.jsx <==
"use client";
import { useEffect, useState } from "react";

export default function RoastList() {
  const [roasts, setRoasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch /api/roasts here
  }, []);

  if (loading) return <p>Loading roasts...</p>;
  return (
    <ul>
      {roasts.map((roast) => (
        <li key={roast.id}>{roast.name}</li>
      ))}
    </ul>
  );
}
=== solution
==> app/page.jsx <==
import RoastList from "@/components/RoastList";

export default function Home() {
  return (
    <main>
      <h1>Copper Kettle Roasters</h1>
      <RoastList />
    </main>
  );
}

==> app/api/roasts/route.js <==
import { NextResponse } from "next/server";
import { roasts } from "@/lib/roasts";

export async function GET() {
  return NextResponse.json(roasts);
}

==> components/RoastList.jsx <==
"use client";
import { useEffect, useState } from "react";

export default function RoastList() {
  const [roasts, setRoasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/roasts")
      .then((res) => res.json())
      .then((data) => {
        setRoasts(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading roasts...</p>;
  return (
    <ul>
      {roasts.map((roast) => (
        <li key={roast.id}>{roast.name}</li>
      ))}
    </ul>
  );
}
=== tests
expr | RoastList is a Client Component | $isClient("components/RoastList.jsx")
expr | After loading, 3 roasts are listed | (await $wait(50), $$("li").length === 3)
expr | The first roast is Morning Ember | (await $wait(50), $text("li") === "Morning Ember")
expr | The loading message goes away | (await $wait(50), !$text().includes("Loading roasts..."))
code | The component fetches /api/roasts | /fetch\(\s*["'`]\/api\/roasts["'`]/
