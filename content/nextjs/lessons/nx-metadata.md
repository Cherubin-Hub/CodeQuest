---
title: Page Metadata
kind: theory_practice
---
=== theory
The text in a browser tab and the summary search engines show come from **metadata**. In Next.js you never write `<head>` or `<title>` yourself. Instead, export a `metadata` object from a layout or a page:

```jsx
// app/gallery/page.jsx
export const metadata = {
  title: "Gallery",
  description: "Photos from our latest exhibition.",
};
```

To brand every title, give the root layout a **title template**. `%s` is replaced by each child page's title, and `default` is used when a page sets no title:

```jsx
// app/layout.jsx
export const metadata = {
  title: {
    template: "%s | Lumen Studio",
    default: "Lumen Studio",
  },
};
```

Now `/gallery` gets the tab title `Gallery | Lumen Studio`.

Good to know: the template applies to pages in **child folders**. The home page `app/page.jsx` sits in the same folder as the root layout, so it usually shows the `default` title. Also, `metadata` works only in Server Components (pages and layouts are, by default).
=== task
Golden Crust Bakery needs proper tab titles.

1. In `app/layout.jsx`, export `metadata` with a `title` object (`template: "%s | Golden Crust"`, `default: "Golden Crust Bakery"`) and `description: "Sourdough and pastries baked fresh every morning."`.
2. In `app/menu/page.jsx`, export `metadata` with `title: "Menu"`.
3. In `app/about/page.jsx`, export `metadata` with `title: "Our Story"` and `description: "Three generations of bakers since 1962."`.
=== hint
Write `export const metadata = { ... };` above the default export in each file.
=== starter
==> app/layout.jsx <==
import Link from "next/link";

// Export the site metadata here

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/menu">Menu</Link>
          <Link href="/about">Our Story</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>Golden Crust Bakery</h1>;
}

==> app/menu/page.jsx <==
export default function MenuPage() {
  return (
    <main>
      <h1>Menu</h1>
      <p>Country loaf, cinnamon knots, almond croissants.</p>
    </main>
  );
}

==> app/about/page.jsx <==
export default function AboutPage() {
  return (
    <main>
      <h1>Our Story</h1>
      <p>It all started with one oven and a family recipe.</p>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Golden Crust",
    default: "Golden Crust Bakery",
  },
  description: "Sourdough and pastries baked fresh every morning.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Home</Link>
          <Link href="/menu">Menu</Link>
          <Link href="/about">Our Story</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>Golden Crust Bakery</h1>;
}

==> app/menu/page.jsx <==
export const metadata = {
  title: "Menu",
};

export default function MenuPage() {
  return (
    <main>
      <h1>Menu</h1>
      <p>Country loaf, cinnamon knots, almond croissants.</p>
    </main>
  );
}

==> app/about/page.jsx <==
export const metadata = {
  title: "Our Story",
  description: "Three generations of bakers since 1962.",
};

export default function AboutPage() {
  return (
    <main>
      <h1>Our Story</h1>
      <p>It all started with one oven and a family recipe.</p>
    </main>
  );
}
=== tests
expr | The home page uses the default title | $meta().title === "Golden Crust Bakery"
expr | The site has a description | $meta().description === "Sourdough and pastries baked fresh every morning."
expr | /menu uses the template | (await $click("nav a[href='/menu']"), $meta().title === "Menu | Golden Crust")
expr | /about has its own title and description | (await $visit("/about"), $meta().title === "Our Story | Golden Crust" && $meta().description === "Three generations of bakers since 1962.")
