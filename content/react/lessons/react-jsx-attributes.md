---
title: JSX Attributes
kind: theory_practice
---
=== theory
JSX tags take attributes just like HTML, with two twists.

**`className` instead of `class`.** `class` is a reserved word in JavaScript, so JSX uses `className`:

```jsx
<p className="tip">Drink water between levels.</p>
```

**Values from JavaScript.** Use quotes for fixed text, or curly braces to pass a JavaScript value:

```jsx
function App() {
  const cover = "https://example.com/synthwave.png";
  const album = "Synthwave Sunset";
  return <img src={cover} alt={album} />;
}
```

There are no quotes around `{cover}`: the braces replace them. Writing `src="{cover}"` would give the literal text `{cover}`.

Images need `src` (where the picture is) and `alt` (a description for screen readers and broken images). The picture won't load here, so the Preview shows the `alt` text in its place.
=== task
Make `App` return a `<div>` with `className` `album`, containing:

1. an `<h2>` showing the `title` variable (`Night Drive`)
2. an `<img />` whose `src` is the `cover` variable and whose `alt` is the `title` variable

Use braces for the variables, not quoted text.
=== hint
`<img src={cover} alt={title} />`, with no quotes around the braces.
=== starter
function App() {
  const title = "Night Drive";
  const cover = "https://example.com/night-drive.png";
  // Add the className, the heading and the image
  return (
    <div>
    </div>
  );
}
=== solution
function App() {
  const title = "Night Drive";
  const cover = "https://example.com/night-drive.png";
  return (
    <div className="album">
      <h2>{title}</h2>
      <img src={cover} alt={title} />
    </div>
  );
}
=== tests
expr | The div has className album | $("div.album") !== null
expr | Heading says Night Drive | text("h2") === "Night Drive"
expr | Image src comes from cover | $("img") !== null && $("img").getAttribute("src") === "https://example.com/night-drive.png"
expr | Image alt is the title | $("img") !== null && $("img").getAttribute("alt") === "Night Drive"
code | Uses braces for src and alt | /src=\{cover\}[\s\S]*alt=\{title\}|alt=\{title\}[\s\S]*src=\{cover\}/
