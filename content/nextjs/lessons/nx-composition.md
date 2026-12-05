---
title: Passing Server Data to Client Components
kind: theory_practice
---
=== theory
Most real screens need both worlds: data loaded on the server **and** a bit of interactivity in the browser. The usual pattern is to let the Server Component fetch, then hand the results to a Client Component through **props**:

```jsx
// app/page.jsx (Server Component)
import { getFlavors } from "@/lib/icecream";
import FlavorVote from "@/components/FlavorVote";

export default async function Home() {
  const flavors = await getFlavors();
  return <FlavorVote names={flavors.map((f) => f.name)} />;
}
```

`FlavorVote` is a `"use client"` file that keeps its own state, such as which flavour got the vote. The data loading stays on the server, close to where the data lives, and the browser only receives what it needs to display.

Props that cross from server to client are sent over the network, so pass just the fields the Client Component uses (here, a list of names) instead of whole records full of things it will never show.
=== task
The music festival's act picker is ready in `components/ActPicker.jsx`. It's a Client Component that takes a `names` prop (an array of strings).

In `app/page.jsx`:

1. Make `Home` `async` and load the acts with `const lineup = await getLineup();`.
2. Pass only the act names to the picker: `names={lineup.map((act) => act.name)}`.

Clicking an act's button should then show `Your pick: <name>`.
=== hint
Replace `names={[]}` with `names={lineup.map((act) => act.name)}` after awaiting `getLineup()` at the top of `Home`.
=== setup
==> lib/festival.js <==
const lineup = [
  { id: 1, name: "The Velvet Owls", stage: "Main", startsAt: "18:00" },
  { id: 2, name: "Neon Harbor", stage: "Forest", startsAt: "19:30" },
  { id: 3, name: "Paper Comets", stage: "Main", startsAt: "21:00" },
  { id: 4, name: "Lumen Drift", stage: "Tent", startsAt: "22:15" },
];

export async function getLineup() {
  return lineup;
}
=== starter
==> app/page.jsx <==
import { getLineup } from "@/lib/festival";
import ActPicker from "@/components/ActPicker";

export default function Home() {
  // Load the lineup here

  return (
    <main>
      <h1>Sunfield Festival</h1>
      <ActPicker names={[]} />
    </main>
  );
}

==> components/ActPicker.jsx <==
"use client";

import { useState } from "react";

export default function ActPicker({ names }) {
  const [pick, setPick] = useState(null);

  return (
    <section>
      <div>
        {names.map((name) => (
          <button key={name} onClick={() => setPick(name)}>
            {name}
          </button>
        ))}
      </div>
      <p className="pick">{pick ? "Your pick: " + pick : "Pick an act"}</p>
    </section>
  );
}
=== solution
==> app/page.jsx <==
import { getLineup } from "@/lib/festival";
import ActPicker from "@/components/ActPicker";

export default async function Home() {
  const lineup = await getLineup();

  return (
    <main>
      <h1>Sunfield Festival</h1>
      <ActPicker names={lineup.map((act) => act.name)} />
    </main>
  );
}

==> components/ActPicker.jsx <==
"use client";

import { useState } from "react";

export default function ActPicker({ names }) {
  const [pick, setPick] = useState(null);

  return (
    <section>
      <div>
        {names.map((name) => (
          <button key={name} onClick={() => setPick(name)}>
            {name}
          </button>
        ))}
      </div>
      <p className="pick">{pick ? "Your pick: " + pick : "Pick an act"}</p>
    </section>
  );
}
=== tests
expr | There is one button per act | $$("button").length === 4 && $text("button") === "The Velvet Owls"
expr | Clicking an act shows it as your pick | (await $click($$("button")[1]), $text(".pick") === "Your pick: Neon Harbor")
code | The page awaits getLineup() | /await\s+getLineup\(\)/
code | Only the names are passed (lineup.map) | /lineup\.map\(/
expr | The page is still a Server Component | !$isClient("app/page.jsx") && $isClient("components/ActPicker.jsx")
