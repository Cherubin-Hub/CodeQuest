---
title: Your First Component
kind: theory_practice
---
=== theory
A component is a function whose name starts with a **capital letter**, and that returns JSX. The capital letter matters: React treats `<button>` as a plain HTML tag, but `<Button>` as one of *your* components.

JSX can return any HTML tags you know, nested inside each other:

```jsx
function App() {
  return (
    <div>
      <h2>Daily Quest</h2>
      <p>Water the garden plants.</p>
    </div>
  );
}
```

When the JSX spans several lines, wrap it in **parentheses** after `return`. Without them, JavaScript would stop at the end of the `return` line and return nothing!

You can also write `export default function App()`. Real React projects use `export default` so other files can import the component. CodeQuest accepts both.
=== task
Make `App` return a `<div>` that contains:

1. an `<h2>` with the text `Snack Menu`
2. a `<p>` with the text `Fresh popcorn is ready.`
=== hint
Wrap both elements in one `<div>`, and put parentheses around the multi-line JSX.
=== starter
function App() {
  return (
    <div>
      <h2>Snack Menu</h2>
    </div>
  );
}
=== solution
function App() {
  return (
    <div>
      <h2>Snack Menu</h2>
      <p>Fresh popcorn is ready.</p>
    </div>
  );
}
=== tests
expr | Has the Snack Menu heading | text("h2") === "Snack Menu"
expr | Has the paragraph | text("p") === "Fresh popcorn is ready."
expr | Both are inside a div | $("div > h2") !== null && $("div > p") !== null
