---
title: Hello, React!
kind: theory_practice
---
=== theory
**React** is a JavaScript library for building user interfaces. Instead of changing the page by hand, you describe what the screen should look like, and React keeps the page in sync with that description.

You build a React app out of **components**. A component is just a JavaScript function that returns some markup:

```jsx
function App() {
  return <h1>Ready, player one!</h1>;
}
```

That HTML-looking line is called **JSX**. It's not a string: it's a special syntax that React turns into real page elements.

In CodeQuest, your component named `App` is drawn in the **Preview** tab every time you press **Run**. Try clicking around in it: it's a real, live page.
=== task
Make the `App` component return an `<h1>` heading with the text `Hello, React!`.
=== hint
Put the text between `<h1>` and `</h1>` after `return`.
=== starter
function App() {
  // Return an <h1> heading here
  return null;
}
=== solution
function App() {
  return <h1>Hello, React!</h1>;
}
=== tests
code | Returns JSX | /return\s*\(?\s*<h1/i
expr | Shows an h1 heading | $("h1") !== null
expr | The heading says Hello, React! | text("h1") === "Hello, React!"
