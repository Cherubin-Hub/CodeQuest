---
title: Project Structure
kind: theory_practice
---
=== theory
A Next.js project is more than one file. These are the folders you will meet most often:

```text
my-shop/
├── app/            routes: page.jsx, layout.jsx, ...
│   └── page.jsx
├── components/     reusable UI pieces
│   └── PriceTag.jsx
├── lib/            data and helper functions
└── public/         static files such as images
```

Only `app/` creates pages. A file in `components/` or `lib/` never becomes a URL on its own, so it is a safe home for shared code. (The name `components` is a convention, not a rule.)

To use a component from another file, **export** it there and **import** it where you need it. The `@/` prefix means "start at the project root", so the import path stays the same no matter how deep the importing file is:

```jsx
// app/page.jsx
import PriceTag from "@/components/PriceTag";

export default function Home() {
  return <PriceTag amount={12} />;
}
```

New projects made with `create-next-app` set up `@/` for you. In the editor, each file gets its own tab, and **New file** adds another.
=== task
The Fernwood Plant Shop is splitting its home page into components.

1. Use **New file** to create `components/SiteHeader.jsx`. Its default export `SiteHeader` returns `<header><h1>Fernwood Plant Shop</h1></header>`.
2. In `app/page.jsx`, import `SiteHeader` and `PlantCard` with `@/components/...` paths.
3. Inside `<main>`, render `<SiteHeader />` first, then two plant cards: `name="Boston Fern"` with `price={14}`, and `name="Snake Plant"` with `price={22}`.
=== hint
Start `app/page.jsx` with `import SiteHeader from "@/components/SiteHeader";` and the same pattern for `PlantCard`.
=== starter
==> app/page.jsx <==
// Import SiteHeader and PlantCard here

export default function Home() {
  return (
    <main>
      {/* SiteHeader, then two PlantCards */}
    </main>
  );
}

==> components/PlantCard.jsx <==
export default function PlantCard({ name, price }) {
  return (
    <article className="card">
      <h2>{name}</h2>
      <p>${price}</p>
    </article>
  );
}
=== solution
==> app/page.jsx <==
import SiteHeader from "@/components/SiteHeader";
import PlantCard from "@/components/PlantCard";

export default function Home() {
  return (
    <main>
      <SiteHeader />
      <PlantCard name="Boston Fern" price={14} />
      <PlantCard name="Snake Plant" price={22} />
    </main>
  );
}

==> components/PlantCard.jsx <==
export default function PlantCard({ name, price }) {
  return (
    <article className="card">
      <h2>{name}</h2>
      <p>${price}</p>
    </article>
  );
}

==> components/SiteHeader.jsx <==
export default function SiteHeader() {
  return (
    <header>
      <h1>Fernwood Plant Shop</h1>
    </header>
  );
}
=== tests
expr | components/SiteHeader.jsx exports a component | typeof $exports("components/SiteHeader.jsx").default === "function"
expr | The header comes first and shows the shop name | $text("main > header:first-child h1") === "Fernwood Plant Shop"
expr | Two plant cards are shown | $$("article.card").length === 2 && $text("article.card:last-child h2") === "Snake Plant"
expr | The cards show the prices | $$("article.card p").map((p) => p.textContent).join(",") === "$14,$22"
code | Components are imported with @/ paths | /from\s+["']@\/components\/SiteHeader["'][\s\S]*from\s+["']@\/components\/PlantCard["']|from\s+["']@\/components\/PlantCard["'][\s\S]*from\s+["']@\/components\/SiteHeader["']/
