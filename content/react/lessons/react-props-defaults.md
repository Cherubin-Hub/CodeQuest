---
title: Default Prop Values
kind: theory_practice
---
=== theory
What happens if a parent forgets to pass a prop? Its value is `undefined`, and nothing shows up in that spot. Often you'd rather have a sensible fallback.

Destructuring lets you set a **default value** with `=`:

```jsx
function Smoothie({ flavor, size = "Medium" }) {
  return <p>{size} {flavor} smoothie</p>;
}

function App() {
  return (
    <div>
      <Smoothie flavor="Mango" size="Large" />
      <Smoothie flavor="Berry" />
    </div>
  );
}
```

The first copy shows `Large Mango smoothie`. The second didn't pass `size`, so it falls back to `Medium Berry smoothie`.

A default is only used when the prop is missing (`undefined`). If the parent passes a value, that value always wins.
=== task
Change `Badge` so its `rank` prop defaults to `Rookie`. It returns a `<span>` with `className` `badge` that reads the `player`, then ` - `, then the `rank`. For example `<Badge player="Luna" rank="Legend" />` shows `Luna - Legend`, and `<Badge player="Tom" />` shows `Tom - Rookie`.

Then make `App` return a `<div>` with two badges: `Luna` with rank `Legend`, and `Tom` with no rank.
=== hint
Write the default inside the braces: `function Badge({ player, rank = "Rookie" })`.
=== starter
function Badge({ player, rank }) {
  // Give rank a default value of "Rookie"
  return <span className="badge">{player} - {rank}</span>;
}

function App() {
  return (
    <div>
      <Badge player="Luna" rank="Legend" />
    </div>
  );
}
=== solution
function Badge({ player, rank = "Rookie" }) {
  return <span className="badge">{player} - {rank}</span>;
}

function App() {
  return (
    <div>
      <Badge player="Luna" rank="Legend" />
      <Badge player="Tom" />
    </div>
  );
}
=== tests
expr | Uses the rank when given | (await render(Badge, { player: "Ivy", rank: "Champion" }), text("span.badge") === "Ivy - Champion")
expr | Falls back to Rookie | (await render(Badge, { player: "Rex" }), text("span.badge") === "Rex - Rookie")
code | Sets the default in destructuring | /rank\s*=\s*["']Rookie["']/
expr | App shows Luna and Tom | $$("span.badge").length === 2 && text("span.badge:nth-of-type(1)") === "Luna - Legend" && text("span.badge:nth-of-type(2)") === "Tom - Rookie"
