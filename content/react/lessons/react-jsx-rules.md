---
title: JSX Rules
kind: theory_practice
---
=== theory
JSX looks like HTML, but it follows a few stricter rules.

**1. Return one parent element.** A component can only return a single element, so this breaks:

```jsx
return (
  <h2>Space Station</h2>
  <p>Oxygen: 98%</p>
);
```

Wrap the pieces in a `<div>`, or in a **fragment** `<>...</>` if you don't want an extra tag on the page:

```jsx
return (
  <>
    <h2>Space Station</h2>
    <p>Oxygen: 98%</p>
  </>
);
```

A fragment groups elements without adding anything to the page: the heading and paragraph sit directly inside the app.

**2. Close every tag.** HTML forgives a missing `</p>`, but JSX doesn't. Every tag needs a closing tag, or must close itself with `/>` (more on that soon).
=== task
The starter returns two elements side by side, which is an error. Fix `App` by wrapping them in a **fragment** (`<>` and `</>`), so it shows:

1. an `<h2>` with the text `Space Station`
2. a `<p>` with the text `Oxygen: 98%`

Don't add a `<div>`.
=== hint
Put `<>` on the line after `return (` and `</>` just before the closing `)`.
=== starter
function App() {
  // Wrap these two elements in a fragment
  return (
    <h2>Space Station</h2>
    <p>Oxygen: 98%</p>
  );
}
=== solution
function App() {
  return (
    <>
      <h2>Space Station</h2>
      <p>Oxygen: 98%</p>
    </>
  );
}
=== tests
code | Uses a fragment | /<>[\s\S]*<\/>/
nocode | No extra div | /<div/
expr | Shows the heading | text("h2") === "Space Station"
expr | Shows the paragraph | text("p") === "Oxygen: 98%"
