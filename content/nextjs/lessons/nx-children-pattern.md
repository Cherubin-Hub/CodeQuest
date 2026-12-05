---
title: Server Content Inside Client Components
kind: theory_practice
---
=== theory
Once a file has `"use client"`, everything it **imports** becomes client code too. So how do you put server-rendered content inside an interactive wrapper, like a collapsible panel?

Pass it as `children`. The Client Component doesn't import the content, it just receives a slot to fill:

```jsx
// components/Drawer.jsx
"use client";
import { useState } from "react";

export default function Drawer({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && children}
    </div>
  );
}
```

```jsx
// app/page.jsx (Server Component)
<Drawer>
  <ToppingList /> {/* rendered on the server */}
</Drawer>
```

The Server Component decides what goes inside and renders it on the server; the Drawer only decides **whether** to show it. This keeps data loading and heavy markup on the server while the toggle runs in the browser. Context providers (like a theme provider) use exactly this trick.
=== task
The museum's East Wing list should fold away. Finish `components/Expander.jsx`:

1. Add state `open` that starts as `false`.
2. Add a `button` under the `h2` that toggles `open`. Its text is `Show` when closed and `Hide` when open.
3. Render `children` only when `open` is true.

Then in `app/page.jsx`, wrap the `ul` in `<Expander title="East Wing">...</Expander>` (replace the plain `h2`). The page must stay a Server Component.
=== hint
`const [open, setOpen] = useState(false);`, then `<button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>` and `{open && children}`.
=== setup
==> lib/museum.js <==
const exhibits = [
  { id: 1, name: "Bronze Age Tools" },
  { id: 2, name: "Clockwork Birds" },
  { id: 3, name: "Maps of the Old Harbour" },
];

export async function getExhibits() {
  console.log("Fetching exhibits");
  return exhibits;
}
=== starter
==> app/page.jsx <==
import { getExhibits } from "@/lib/museum";
import Expander from "@/components/Expander";

export default async function Home() {
  const exhibits = await getExhibits();

  return (
    <main>
      <h1>Harbour Museum</h1>
      {/* Wrap the list in <Expander title="East Wing"> */}
      <h2>East Wing</h2>
      <ul>
        {exhibits.map((exhibit) => (
          <li key={exhibit.id}>{exhibit.name}</li>
        ))}
      </ul>
    </main>
  );
}

==> components/Expander.jsx <==
"use client";

import { useState } from "react";

export default function Expander({ title, children }) {
  // Add the open state here

  return (
    <section>
      <h2>{title}</h2>
      {/* Add the Show / Hide button and show children only when open */}
    </section>
  );
}
=== solution
==> app/page.jsx <==
import { getExhibits } from "@/lib/museum";
import Expander from "@/components/Expander";

export default async function Home() {
  const exhibits = await getExhibits();

  return (
    <main>
      <h1>Harbour Museum</h1>
      <Expander title="East Wing">
        <ul>
          {exhibits.map((exhibit) => (
            <li key={exhibit.id}>{exhibit.name}</li>
          ))}
        </ul>
      </Expander>
    </main>
  );
}

==> components/Expander.jsx <==
"use client";

import { useState } from "react";

export default function Expander({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h2>{title}</h2>
      <button onClick={() => setOpen(!open)}>{open ? "Hide" : "Show"}</button>
      {open && children}
    </section>
  );
}
=== tests
expr | The list starts hidden behind a Show button | $$("li").length === 0 && $text("button") === "Show" && $text("h2") === "East Wing"
expr | Clicking Show reveals the 3 exhibits | (await $click("button"), $$("li").length === 3 && $text("button") === "Hide")
expr | Clicking again hides them | (await $click("button"), await $click("button"), $$("li").length === 0 && $text("button") === "Show")
expr | The exhibits are still loaded on the server | !$isClient("app/page.jsx") && $logs().includes("[server] Fetching exhibits")
