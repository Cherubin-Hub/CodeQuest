---
title: Props of Any Type
kind: theory_practice
---
=== theory
Quoted props are always **strings**. To pass anything else (a number, a boolean, an array, an object), use curly braces:

```jsx
<Plant
  name="Monstera"
  height={120}
  indoor={true}
  tags={["leafy", "easy"]}
  care={{ water: "weekly", light: "bright" }}
/>
```

Now `height` is a real number (so `height * 2` works), `indoor` is a real boolean, and `tags` is a real array. Notice `care={{ ... }}`: braces for JavaScript, then braces for the object, just like `style`.

Inside the component, use them like any JavaScript values:

```jsx
function Plant({ name, height, tags, care }) {
  return <p>{name}: {height / 100}m, water {care.water}, {tags.length} tags</p>;
}
```
=== task
Write a `HeroStats` component that destructures `name`, `hp`, `items` and `stats`, and returns a `<div>` with `className` `hero` containing:

1. an `<h3>` with the `name`
2. a `<p>` with `className` `hp` that reads `HP: ` followed by `hp * 2` (the hero's HP is doubled by armor)
3. a `<p>` with `className` `items` that reads `Items: ` followed by `items.length`
4. a `<p>` with `className` `power` that reads `Power: ` followed by `stats.power`

Then render it in `App` with `name` `Aria`, `hp` the **number** `50`, `items` the array `["sword", "shield", "potion"]`, and `stats` the object `{ power: 9 }`. The preview should show `HP: 100`, `Items: 3` and `Power: 9`.
=== hint
Use braces for non-strings: `hp={50}`, `items={["sword", "shield", "potion"]}`, `stats={{ power: 9 }}`.
=== starter
function HeroStats({ name, hp, items, stats }) {
  // Show the name, doubled hp, item count and power
  return (
    <div className="hero">
      <h3>{name}</h3>
    </div>
  );
}

function App() {
  return <HeroStats name="Aria" />;
}
=== solution
function HeroStats({ name, hp, items, stats }) {
  return (
    <div className="hero">
      <h3>{name}</h3>
      <p className="hp">HP: {hp * 2}</p>
      <p className="items">Items: {items.length}</p>
      <p className="power">Power: {stats.power}</p>
    </div>
  );
}

function App() {
  return (
    <HeroStats
      name="Aria"
      hp={50}
      items={["sword", "shield", "potion"]}
      stats={{ power: 9 }}
    />
  );
}
=== tests
expr | HeroStats doubles hp | (await render(HeroStats, { name: "Bo", hp: 7, items: [], stats: { power: 1 } }), text("p.hp") === "HP: 14")
expr | HeroStats counts items and reads power | (await render(HeroStats, { name: "Bo", hp: 7, items: ["a", "b"], stats: { power: 4 } }), text("p.items") === "Items: 2" && text("p.power") === "Power: 4")
code | Passes hp as a number | /hp=\{\s*50\s*\}/
expr | App shows Aria's stats | text("h3") === "Aria" && text("p.hp") === "HP: 100" && text("p.items") === "Items: 3" && text("p.power") === "Power: 9"
