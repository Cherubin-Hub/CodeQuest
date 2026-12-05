---
title: Reusing Components
kind: theory_practice
---
=== theory
Write a component once, use it as many times as you like. Each `<Tag />` is a separate copy on the page.

```jsx
function Star() {
  return <span>⭐</span>;
}

function Rating() {
  return (
    <p>
      <Star />
      <Star />
      <Star />
    </p>
  );
}
```

The Preview shows three stars. If you later change `Star` to show 🌟 instead, all three copies change together. That's the power of reuse: fix or restyle something in one place, and it's fixed everywhere.

Right now every copy looks exactly the same. In the Props chapter you'll learn how to give each copy its own data, like a different name or score. For now, enjoy the copy-paste-free life!
=== task
Create a `Heart` component that returns a `<span>` with `className` `heart` and the text `❤️`.

Then make `App` return a `<div>` containing:

1. an `<h2>` with the text `Lives`
2. three `<Heart />` components in a row
=== hint
Define `Heart` once, then write `<Heart />` three times inside the div.
=== starter
// Create the Heart component here

function App() {
  return (
    <div>
      <h2>Lives</h2>
      {/* Show three hearts */}
    </div>
  );
}
=== solution
function Heart() {
  return <span className="heart">❤️</span>;
}

function App() {
  return (
    <div>
      <h2>Lives</h2>
      <Heart />
      <Heart />
      <Heart />
    </div>
  );
}
=== tests
expr | Heart is a component | typeof Heart === "function" && (await render(Heart), $("span.heart") !== null && text("span.heart") === "❤️")
expr | App shows the Lives heading | text("h2") === "Lives"
expr | App shows three hearts | $$("span.heart").length === 3
code | Uses Heart three times | /(<Heart\s*\/>[\s\S]*){3}/
