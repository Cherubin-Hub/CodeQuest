---
title: Conditional Classes and Styles
kind: theory_practice
---
=== theory
Conditions don't only decide *whether* something shows. They can also change *how* it looks. Any attribute can take a ternary inside `{}`:

```jsx
function Seat({ number, taken }) {
  return (
    <span
      className={taken ? "seat taken" : "seat free"}
      style={{ color: taken ? "gray" : "blue" }}
    >
      Seat {number}
    </span>
  );
}
```

Here the same `<span>` gets a different `className` and a different text color depending on the `taken` prop. Class names are useful for real stylesheets and for finding elements; inline `style` lets you see the change right away in the Preview.

Tip: keep the element the same and only switch the value. That's often cleaner than writing two almost identical blocks of JSX.
=== task
Finish the `Plant` component. It receives `name` (a string) and `thirsty` (a boolean) and returns an `<li>` showing the `name`.

- When `thirsty` is `true`: `className` is `thirsty` and the text color is `red`
- When `thirsty` is `false`: `className` is `happy` and the text color is `green`

Use ternaries for both the `className` and the `style` color. `App` already lists three plants.
=== hint
`<li className={thirsty ? "thirsty" : "happy"} style={{ color: thirsty ? "red" : "green" }}>`
=== starter
function Plant({ name, thirsty }) {
  // Pick the className and color based on thirsty
  return <li className="happy">{name}</li>;
}

function App() {
  return (
    <ul>
      <Plant name="Fern" thirsty={true} />
      <Plant name="Cactus" thirsty={false} />
      <Plant name="Basil" thirsty={true} />
    </ul>
  );
}
=== solution
function Plant({ name, thirsty }) {
  return (
    <li
      className={thirsty ? "thirsty" : "happy"}
      style={{ color: thirsty ? "red" : "green" }}
    >
      {name}
    </li>
  );
}

function App() {
  return (
    <ul>
      <Plant name="Fern" thirsty={true} />
      <Plant name="Cactus" thirsty={false} />
      <Plant name="Basil" thirsty={true} />
    </ul>
  );
}
=== tests
expr | A thirsty plant gets class thirsty | (await render(Plant, { name: "Mint", thirsty: true }), $("li").className === "thirsty" && text("li") === "Mint")
expr | A thirsty plant is red | (await render(Plant, { name: "Mint", thirsty: true }), $("li").style.color === "red")
expr | A happy plant gets class happy and is green | (await render(Plant, { name: "Aloe", thirsty: false }), $("li").className === "happy" && $("li").style.color === "green")
expr | App shows two thirsty plants | $$("li.thirsty").length === 2 && $$("li.happy").length === 1
