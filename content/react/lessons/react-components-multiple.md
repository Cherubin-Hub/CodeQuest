---
title: Many Components
kind: theory_practice
---
=== theory
One giant `App` gets messy fast. React's big idea is splitting the screen into small **components**, each one a function with a capital-letter name that returns JSX.

Once a component exists, you use it like a brand-new HTML tag:

```jsx
function Logo() {
  return <h1>Rocket Burgers</h1>;
}

function OpeningHours() {
  return <p>Open 11am to 10pm</p>;
}

function App() {
  return (
    <div>
      <Logo />
      <OpeningHours />
    </div>
  );
}
```

`<Logo />` tells React: "call `Logo` and put whatever it returns right here." A component with nothing inside it is written self-closing, just like `<img />`.

Components are defined at the top level of the file, never inside another component. In the Preview you only see the final HTML: the heading and paragraph, with no trace of the component names.
=== task
Create two new components and use them in `App`:

1. `Title`, which returns an `<h2>` with the text `Starship Crew`
2. `Mission`, which returns a `<p>` with the text `Destination: Mars`

`App` should return a `<div>` that renders `<Title />` and then `<Mission />`.
=== hint
Write each component as its own `function` above `App`, then use them as `<Title />` and `<Mission />`.
=== starter
// Define Title and Mission here

function App() {
  return (
    <div>
      {/* Use your components here */}
    </div>
  );
}
=== solution
function Title() {
  return <h2>Starship Crew</h2>;
}

function Mission() {
  return <p>Destination: Mars</p>;
}

function App() {
  return (
    <div>
      <Title />
      <Mission />
    </div>
  );
}
=== tests
expr | Title is a component | typeof Title === "function" && (await render(Title), text("h2") === "Starship Crew")
expr | Mission is a component | typeof Mission === "function" && (await render(Mission), text("p") === "Destination: Mars")
code | App uses both components | /<Title\s*\/>[\s\S]*<Mission\s*\/>/
expr | App shows both | text("h2") === "Starship Crew" && text("p") === "Destination: Mars"
