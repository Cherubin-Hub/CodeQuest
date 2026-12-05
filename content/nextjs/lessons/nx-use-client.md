---
title: Client Components with "use client"
kind: theory_practice
---
=== theory
Server Components can't react to clicks or remember anything between renders. For that you need a **Client Component**: a component whose JavaScript is also sent to the browser, so hooks like `useState` and handlers like `onClick` work.

You opt in by writing the `"use client"` directive as the **very first line** of the file, before any imports:

```jsx
// components/LikeButton.jsx
"use client";

import { useState } from "react";

export default function LikeButton() {
  const [likes, setLikes] = useState(0);
  return <button onClick={() => setLikes(likes + 1)}>Likes: {likes}</button>;
}
```

A Server Component can import and render it like any other component: `<LikeButton />`. Next.js still renders Client Components to HTML on the server for the first paint, then the browser "hydrates" them so they become interactive.

Keep the directive in small, interactive files. Your pages stay Server Components, so most of your UI ships no extra JavaScript. If you forget the directive, Next.js stops with an error telling you the component uses a hook and must be a Client Component.
=== task
The board game café's score keeper crashes. Fix `components/ScoreCounter.jsx`:

1. Add the `"use client"` directive at the top of the file.
2. Give the button an `onClick` that adds 1 to `score`, so the paragraph goes `Score: 0`, `Score: 1`, `Score: 2`...

Leave `app/page.jsx` as a Server Component (no directive there).
=== hint
First line: `"use client";`. Then `<button onClick={() => setScore(score + 1)}>+1 point</button>`.
=== starter
==> app/page.jsx <==
import ScoreCounter from "@/components/ScoreCounter";

export default function Home() {
  return (
    <main>
      <h1>Board Game Night</h1>
      <ScoreCounter />
    </main>
  );
}

==> components/ScoreCounter.jsx <==
import { useState } from "react";

export default function ScoreCounter() {
  const [score, setScore] = useState(0);

  return (
    <section>
      <h2>Meeple Points</h2>
      <p>Score: {score}</p>
      {/* Add an onClick that adds 1 to score */}
      <button>+1 point</button>
    </section>
  );
}
=== solution
==> app/page.jsx <==
import ScoreCounter from "@/components/ScoreCounter";

export default function Home() {
  return (
    <main>
      <h1>Board Game Night</h1>
      <ScoreCounter />
    </main>
  );
}

==> components/ScoreCounter.jsx <==
"use client";

import { useState } from "react";

export default function ScoreCounter() {
  const [score, setScore] = useState(0);

  return (
    <section>
      <h2>Meeple Points</h2>
      <p>Score: {score}</p>
      <button onClick={() => setScore(score + 1)}>+1 point</button>
    </section>
  );
}
=== tests
expr | ScoreCounter is a Client Component | $isClient("components/ScoreCounter.jsx")
expr | The score starts at 0 | $text("p") === "Score: 0"
expr | One click shows Score: 1 | (await $click("button"), $text("p") === "Score: 1")
expr | Three clicks show Score: 3 | (await $click("button"), await $click("button"), await $click("button"), $text("p") === "Score: 3")
expr | The page stays a Server Component | !$isClient("app/page.jsx") && $text("h1") === "Board Game Night"
