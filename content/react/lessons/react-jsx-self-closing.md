---
title: Self-Closing Tags and Comments
kind: theory_practice
---
=== theory
Some elements never have anything inside them: images, line breaks, text inputs. In HTML you can write `<br>` and move on, but JSX insists every tag is closed. For empty elements, close the tag itself with `/>`:

```jsx
<img src="fern.png" alt="Fern" />
<br />
<input placeholder="Plant name" />
```

Forget the slash and you'll get a compile error, so this is a very common first bug!

Need a note in your JSX? Regular `//` comments don't work between tags. Wrap a block comment in braces instead:

```jsx
<div>
  {/* Watering schedule goes here */}
  <p>Water on Sundays</p>
</div>
```

JSX comments are ignored completely: they never show up in the Preview.
=== task
The starter has broken, unclosed tags. Fix `App` so it returns a `<div>` with:

1. an `<h2>` with the text `Plant Tracker`
2. an `<img />` with `alt` `Cactus` and `src` `cactus.png`
3. a `<br />`
4. an `<input />` with `placeholder` `Add a plant`
5. a JSX comment `{/* ... */}` anywhere inside the div (any text)
=== hint
Add `/` before `>` on `<img>`, `<br>` and `<input>`, and write the comment as `{/* note */}`.
=== starter
function App() {
  // Close the empty tags and add a JSX comment
  return (
    <div>
      <h2>Plant Tracker</h2>
      <img src="cactus.png" alt="Cactus">
      <br>
      <input placeholder="Add a plant">
    </div>
  );
}
=== solution
function App() {
  return (
    <div>
      {/* Header and new-plant form */}
      <h2>Plant Tracker</h2>
      <img src="cactus.png" alt="Cactus" />
      <br />
      <input placeholder="Add a plant" />
    </div>
  );
}
=== tests
expr | Shows the heading | text("h2") === "Plant Tracker"
expr | Has the cactus image | $("img") !== null && $("img").getAttribute("alt") === "Cactus" && $("img").getAttribute("src") === "cactus.png"
expr | Has a line break | $("br") !== null
expr | Has the input with a placeholder | $("input") !== null && $("input").getAttribute("placeholder") === "Add a plant"
code | Uses a JSX comment | /\{\s*\/\*[\s\S]*?\*\/\s*\}/
