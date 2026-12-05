---
title: Global Styles with globals.css
kind: theory_practice
---
=== theory
Time to make things pretty! The simplest way to style a Next.js app is a **global stylesheet**: a plain CSS file whose rules apply to every page.

By convention it's called `app/globals.css`, and you **import it in the root layout**. Since every page sits inside that layout, every page gets the styles:

```css
/* app/globals.css */
body {
  margin: 0;
  background-color: #f0f7ff;
}

.badge {
  padding: 2px 8px;
  border-radius: 999px;
}
```

```jsx
// app/layout.jsx
import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

Notice the import has **no name**: `import "./globals.css";` just loads the file. Then you use the classes with React's `className` attribute (not `class`): `<span className="badge">New</span>`.

Global CSS is great for base styles like fonts, colours and resets. Because every rule is shared, keep it small: a `.title` class defined here affects every `.title` on the site. In the next lesson you'll meet a way to keep component styles separate.
=== task
Give the Crumb & Co. bakery its first stylesheet:

1. In `app/globals.css`, add a `body` rule with `background-color: #fff8f0;` and a `.banner` rule with `background-color: #7c2d12;` and `color: white;`.
2. In `app/layout.jsx`, import the stylesheet with `import "./globals.css";`.
3. Still in the layout, give the `<header>` the class name `banner`.
=== hint
Add `import "./globals.css";` as the first line of the layout, and change `<header>` to `<header className="banner">`.
=== starter
==> app/globals.css <==
/* Add the body and .banner rules here */

==> app/layout.jsx <==
export const metadata = { title: "Crumb & Co." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <strong>Crumb & Co.</strong>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Fresh from the oven</h1>
      <p>Sourdough, croissants and cinnamon knots, baked every morning.</p>
    </main>
  );
}
=== solution
==> app/globals.css <==
body {
  background-color: #fff8f0;
}

.banner {
  background-color: #7c2d12;
  color: white;
}

==> app/layout.jsx <==
import "./globals.css";

export const metadata = { title: "Crumb & Co." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="banner">
          <strong>Crumb & Co.</strong>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Fresh from the oven</h1>
      <p>Sourdough, croissants and cinnamon knots, baked every morning.</p>
    </main>
  );
}
=== tests
expr | The header has the banner class | !!$("header.banner")
expr | The banner style is applied to the header | (() => { const h = $("header"); const c = h.ownerDocument.defaultView.getComputedStyle(h).backgroundColor; return c === "rgb(124, 45, 18)" || c === "#7c2d12"; })()
code | The layout imports ./globals.css | /==> app\/layout\.jsx <==[\s\S]*import\s+["']\.\/globals\.css["']/
code | globals.css has a body rule with the background colour | /body\s*\{[^}]*background-color:\s*#fff8f0/i
code | globals.css has a .banner rule | /\.banner\s*\{[^}]*color:\s*white/i
