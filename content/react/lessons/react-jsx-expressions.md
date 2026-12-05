---
title: Curly Braces in JSX
kind: theory_practice
---
=== theory
Inside JSX, curly braces `{ }` open a little window back into JavaScript. Whatever expression you put inside is evaluated, and its result appears on the page.

```jsx
function App() {
  const hero = "Nova";
  const level = 4;
  return (
    <div>
      <h2>{hero}</h2>
      <p>Level {level}</p>
      <p>Next level: {level + 1}</p>
      <p>{hero.toUpperCase()}</p>
    </div>
  );
}
```

You can use variables, math, string methods and function calls: anything that produces a value. Statements like `if` or `for` don't work inside braces, because they don't produce a value.

In the Preview, the paragraphs read `Level 4`, `Next level: 5` and `NOVA`. Change `level` and press Run: the page follows the data.
=== task
The starter already defines `pet`, `treats` and `price`. Make `App` return a `<div>` with:

1. an `<h2>` showing the `pet` variable (`Biscuit`)
2. a `<p>` that reads `Treats: 3`, using `treats`
3. a `<p>` that reads `Total: 6`, computing `treats * price` inside the braces

Use the variables in braces, don't type the values by hand.
=== hint
Write text and braces side by side: `<p>Treats: {treats}</p>`.
=== starter
function App() {
  const pet = "Biscuit";
  const treats = 3;
  const price = 2;
  // Show the pet, the treats and the total in the JSX
  return (
    <div>
      <h2>Pet name here</h2>
    </div>
  );
}
=== solution
function App() {
  const pet = "Biscuit";
  const treats = 3;
  const price = 2;
  return (
    <div>
      <h2>{pet}</h2>
      <p>Treats: {treats}</p>
      <p>Total: {treats * price}</p>
    </div>
  );
}
=== tests
expr | Heading shows the pet | text("h2") === "Biscuit"
expr | Shows the treats | text("p:nth-of-type(1)") === "Treats: 3"
expr | Shows the total | text("p:nth-of-type(2)") === "Total: 6"
code | Uses the pet variable in braces | /\{pet\}/
code | Computes the total in braces | /\{\s*treats\s*\*\s*price\s*\}/
