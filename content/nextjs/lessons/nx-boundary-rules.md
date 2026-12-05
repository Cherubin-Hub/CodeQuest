---
title: Rules of the Server-Client Boundary
kind: theory_practice
---
=== theory
When a Server Component renders a Client Component, its props are **serialized**: turned into data, sent to the browser and rebuilt there. That sets a few rules:

| Prop value | Allowed across the boundary? |
|---|---|
| strings, numbers, booleans, `null` | Yes |
| arrays and plain objects of those | Yes |
| JSX (including `children`) | Yes |
| a regular function, like `() => alert("hi")` | No |
| a Server Action (`"use server"`) | Yes |

A function is code, not data, so it can't make the trip. Writing `onClick` on a tag inside a Server Component fails for the same reason.

The fix is almost always the same: **move the interactive bit into a small Client Component** that owns its handler and state, and pass it plain data:

```jsx
// app/page.jsx (Server Component)
<FollowButton artist="Neon Harbor" />
```

```jsx
// components/FollowButton.jsx
"use client";
import { useState } from "react";

export default function FollowButton({ artist }) {
  const [following, setFollowing] = useState(false);
  return <button onClick={() => setFollowing(true)}>{following ? "Following " + artist : "Follow"}</button>;
}
```

The page stays on the server; only the tiny button ships JavaScript.
=== task
The bike rental page crashes because `app/page.jsx` passes a function (`onReserve`) to a Client Component. Fix it:

1. In `app/page.jsx`, remove the `onReserve` function and pass the plain string instead: `<ReserveButton bikeName={bike.name} />`.
2. In `components/ReserveButton.jsx`, take a `bikeName` prop and keep a `reserved` state (starts `false`). On click, set it to `true` and run `console.log("Reserved " + bikeName)`.
3. The button text is `Reserve` before the click and `Reserved` after.

Keep `app/page.jsx` a Server Component.
=== hint
`const [reserved, setReserved] = useState(false);` and `onClick={() => { setReserved(true); console.log("Reserved " + bikeName); }}`.
=== setup
==> lib/bikes.js <==
const bikes = [
  { id: "b1", name: "City Cruiser", pricePerHour: 6 },
  { id: "b2", name: "Trail Blazer", pricePerHour: 9 },
  { id: "b3", name: "Cargo Hauler", pricePerHour: 11 },
];

export async function getBikes() {
  return bikes;
}
=== starter
==> app/page.jsx <==
import { getBikes } from "@/lib/bikes";
import ReserveButton from "@/components/ReserveButton";

export default async function Home() {
  const bikes = await getBikes();

  return (
    <main>
      <h1>Spoke & Pedal Rentals</h1>
      <ul>
        {bikes.map((bike) => (
          <li key={bike.id}>
            {bike.name}: ${bike.pricePerHour}/hour
            <ReserveButton onReserve={() => console.log("Reserved " + bike.name)} />
          </li>
        ))}
      </ul>
    </main>
  );
}

==> components/ReserveButton.jsx <==
"use client";

import { useState } from "react";

export default function ReserveButton({ onReserve }) {
  return <button onClick={onReserve}>Reserve</button>;
}
=== solution
==> app/page.jsx <==
import { getBikes } from "@/lib/bikes";
import ReserveButton from "@/components/ReserveButton";

export default async function Home() {
  const bikes = await getBikes();

  return (
    <main>
      <h1>Spoke & Pedal Rentals</h1>
      <ul>
        {bikes.map((bike) => (
          <li key={bike.id}>
            {bike.name}: ${bike.pricePerHour}/hour
            <ReserveButton bikeName={bike.name} />
          </li>
        ))}
      </ul>
    </main>
  );
}

==> components/ReserveButton.jsx <==
"use client";

import { useState } from "react";

export default function ReserveButton({ bikeName }) {
  const [reserved, setReserved] = useState(false);

  function handleClick() {
    setReserved(true);
    console.log("Reserved " + bikeName);
  }

  return <button onClick={handleClick}>{reserved ? "Reserved" : "Reserve"}</button>;
}
=== tests
expr | Every bike has a Reserve button | $$("button").length === 3 && $$("button").every((b) => b.textContent === "Reserve")
expr | Clicking a button changes only that one to Reserved | (await $click($$("button")[0]), $text($$("button")[0]) === "Reserved" && $text($$("button")[1]) === "Reserve")
expr | The click logs in the browser, not on the server | (await $click($$("button")[1]), $logs().includes("Reserved Trail Blazer"))
nocode | No function is passed as onReserve | /onReserve=/
expr | The page is still a Server Component | !$isClient("app/page.jsx")
