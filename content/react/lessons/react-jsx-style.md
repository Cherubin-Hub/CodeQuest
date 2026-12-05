---
title: Inline Styles
kind: theory_practice
---
=== theory
In HTML you write `style="color: red"`. In JSX, `style` takes a **JavaScript object** instead:

```jsx
<p style={{ color: "teal", fontSize: "20px" }}>Mint Latte</p>
```

Why two pairs of braces? The outer `{ }` means "here comes JavaScript", and the inner `{ }` is the object itself.

CSS property names become **camelCase**: `font-size` becomes `fontSize`, `background-color` becomes `backgroundColor`, `text-align` becomes `textAlign`. Values are usually strings, like `"20px"` or `"bold"`.

You can also keep the object in a variable:

```jsx
const badge = { backgroundColor: "gold", padding: "8px" };
return <span style={badge}>Barista of the Month</span>;
```

Run it and the Preview shows the colors right away.
=== task
Make `App` return a `<div>` with:

1. an `<h2>` with the text `Café Menu`, styled with `color` `brown` and `textAlign` `center`
2. a `<p>` with the text `Cocoa: $3`, styled with `backgroundColor` `beige` and `fontWeight` `bold`

Use inline style objects.
=== hint
`style={{ color: "brown", textAlign: "center" }}`: camelCase names, string values.
=== starter
function App() {
  return (
    <div>
      {/* Add style objects to these two elements */}
      <h2>Café Menu</h2>
      <p>Cocoa: $3</p>
    </div>
  );
}
=== solution
function App() {
  return (
    <div>
      <h2 style={{ color: "brown", textAlign: "center" }}>Café Menu</h2>
      <p style={{ backgroundColor: "beige", fontWeight: "bold" }}>Cocoa: $3</p>
    </div>
  );
}
=== tests
expr | Heading text is right | text("h2") === "Café Menu"
expr | Heading is brown and centered | $("h2").style.color === "brown" && $("h2").style.textAlign === "center"
expr | Paragraph has a beige background | text("p") === "Cocoa: $3" && $("p").style.backgroundColor === "beige"
expr | Paragraph is bold | $("p").style.fontWeight === "bold"
code | Uses camelCase properties | /backgroundColor/
