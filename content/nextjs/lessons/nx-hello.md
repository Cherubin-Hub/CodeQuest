---
title: Hello, Next.js!
kind: theory_practice
---
=== theory
**Next.js** is a framework built on top of React. React gives you components; Next.js adds the rest of a real website: pages with their own URLs, layouts, data loading and server code.

In Next.js, the **files you create become pages**. Everything lives in a folder called `app`, and the file `app/page.jsx` is the home page, shown at `/`.

A page is a React component that is the file's **default export**:

```jsx
export default function Home() {
  return (
    <main>
      <h1>Moonlight Bakery</h1>
      <p>Fresh bread every night.</p>
    </main>
  );
}
```

Press **Run** and look at the **Preview** tab: it works like a small browser, with an address bar showing `localhost:3000/`, the address a Next.js app has on your own computer.
=== task
Finish the home page in `app/page.jsx`: inside `<main>`, add an `h1` that says `Welcome to my Next.js app` above the paragraph.
=== hint
Put `<h1>Welcome to my Next.js app</h1>` on the line just after `<main>`.
=== starter
export default function Home() {
  return (
    <main>
      {/* Add your h1 here */}
      <p>This page lives at app/page.jsx.</p>
    </main>
  );
}
=== solution
export default function Home() {
  return (
    <main>
      <h1>Welcome to my Next.js app</h1>
      <p>This page lives at app/page.jsx.</p>
    </main>
  );
}
=== tests
expr | The page has an h1 | $$("h1").length === 1
expr | The heading says Welcome to my Next.js app | $text("h1") === "Welcome to my Next.js app"
expr | The heading comes before the paragraph | !!$("main > h1 + p")
expr | The home page is shown at / | $path() === "/"
