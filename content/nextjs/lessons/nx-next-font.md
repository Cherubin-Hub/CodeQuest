---
title: Fonts with next/font
kind: theory_practice
---
=== theory
Loading web fonts the usual way (a `<link>` to a font service) can make text jump when the font finally arrives. `next/font` fixes this: it downloads the font files **when you build**, serves them from your own site and sizes the fallback font to match, so there's no layout shift and no request to Google from your visitors' browsers.

Import a font by name from `next/font/google`, call it once at the **top level** of a file, and use its `className`:

```jsx
// app/layout.jsx
import { Lora } from "next/font/google";

const lora = Lora({ subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={lora.className}>{children}</body>
    </html>
  );
}
```

- Font names with spaces use underscores: `Roboto_Mono`, `Space_Grotesk`.
- `subsets` picks which characters to include; `["latin"]` covers English.
- The returned object has `className` (apply the font), `style` (an inline style alternative) and `variable` (for CSS variables).

Putting the class on `<body>` in the root layout sets the font for the whole site. You can call a second font and put its `className` on just one element, like a heading or a timetable.
=== task
Give the Riverbank Music Festival site its fonts:

1. In `app/layout.jsx`, import `Inter` from `next/font/google`, create `const inter = Inter({ subsets: ["latin"] });` at the top level, and put `className={inter.className}` on `<body>`.
2. In `app/page.jsx`, import `Roboto_Mono` from `next/font/google`, create `const mono = Roboto_Mono({ subsets: ["latin"] });` and put `className={mono.className}` on the `<ul>` with the timetable.
=== hint
Call the font functions outside the components, right after the imports. Then use `{inter.className}` on `<body>` and `{mono.className}` on `<ul>`.
=== starter
==> app/layout.jsx <==
// Load Inter here and use it on <body>

export const metadata = { title: "Riverbank Music Festival" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

==> app/page.jsx <==
// Load Roboto_Mono here and use it on the <ul>

export default function Home() {
  return (
    <main>
      <h1>Riverbank Music Festival</h1>
      <ul>
        <li>18:00 Velvet Lanterns</li>
        <li>19:30 Moss and Marrow</li>
        <li>21:00 Neon Herons</li>
      </ul>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata = { title: "Riverbank Music Festival" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}

==> app/page.jsx <==
import { Roboto_Mono } from "next/font/google";

const mono = Roboto_Mono({ subsets: ["latin"] });

export default function Home() {
  return (
    <main>
      <h1>Riverbank Music Festival</h1>
      <ul className={mono.className}>
        <li>18:00 Velvet Lanterns</li>
        <li>19:30 Moss and Marrow</li>
        <li>21:00 Neon Herons</li>
      </ul>
    </main>
  );
}
=== tests
expr | The body gets a font class | $html().querySelector('[data-cq="body"]').className !== ""
expr | The timetable uses a different font class than the body | $("ul").className !== "" && $("ul").className !== $html().querySelector('[data-cq="body"]').className
code | Inter is loaded with the latin subset | /import\s*\{\s*Inter\s*\}\s*from\s*["']next\/font\/google["'][\s\S]*Inter\(\{\s*subsets:\s*\[\s*["']latin["']\s*\]\s*\}\)/
code | Roboto_Mono is loaded from next/font/google | /import\s*\{\s*Roboto_Mono\s*\}\s*from\s*["']next\/font\/google["']/
code | The body uses inter.className | /<body\s+className=\{inter\.className\}/
