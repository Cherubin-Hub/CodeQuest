---
title: The children Prop
kind: theory_practice
---
=== theory
So far components have been self-closing, like `<Badge />`. But you can also give a component an opening and a closing tag and put content **between** them:

```jsx
function Panel({ children }) {
  return <div className="panel">{children}</div>;
}

function App() {
  return (
    <Panel>
      <h3>Inventory</h3>
      <p>3 potions, 1 map</p>
    </Panel>
  );
}
```

Whatever sits between `<Panel>` and `</Panel>` arrives in a special prop called **`children`**. The component decides where to place it, here inside a `div`.

This is perfect for "wrapper" components: frames, cards, layouts and boxes that don't care what goes inside them. In the Preview, the heading and paragraph appear inside the panel `div`.
=== task
Write a `Frame` component that destructures `title` and `children` and returns a `<section>` with `className` `frame`, containing an `<h3>` with the `title`, followed by the `children`.

Then make `App` return a `<Frame>` with `title` `Space Log` and, between its tags, a `<p>` with the text `Day 12: spotted a comet.`
=== hint
`<section className="frame"><h3>{title}</h3>{children}</section>`, and use `<Frame title="Space Log">...</Frame>` in `App`.
=== starter
// Write the Frame component here

function App() {
  return (
    <div>
      {/* Wrap the paragraph in a Frame */}
      <p>Day 12: spotted a comet.</p>
    </div>
  );
}
=== solution
function Frame({ title, children }) {
  return (
    <section className="frame">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function App() {
  return (
    <Frame title="Space Log">
      <p>Day 12: spotted a comet.</p>
    </Frame>
  );
}
=== tests
expr | Frame shows its title | typeof Frame === "function" && (await render(Frame, { title: "Notes" }), text("section.frame > h3") === "Notes")
expr | Frame shows its children | typeof Frame === "function" && (await render(Frame, { title: "Notes", children: React.createElement("p", null, "Hello there") }), text("section.frame > p") === "Hello there")
code | Uses children | /\{\s*children\s*\}/
expr | App wraps the log entry in the Frame | text("section.frame > h3") === "Space Log" && text("section.frame > p") === "Day 12: spotted a comet."
