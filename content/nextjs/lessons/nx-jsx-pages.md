---
title: JSX in a Page
kind: theory_practice
---
=== theory
A Next.js page is an ordinary React component, so everything you know about **JSX** works here too:

- Curly braces `{ }` drop a JavaScript value into the markup.
- `array.map()` turns a list of data into a list of elements. Each element needs a unique `key`.
- You can write small helper components in the same file and use them like tags.

```jsx
// app/page.jsx
const flavours = [
  { id: 1, name: "Pistachio" },
  { id: 2, name: "Lemon Sorbet" },
];

function Sign() {
  return <p>Two scoops for the price of one!</p>;
}

export default function Home() {
  return (
    <main>
      <h1>{flavours.length} flavours today</h1>
      <ul>
        {flavours.map((f) => (
          <li key={f.id}>{f.name}</li>
        ))}
      </ul>
      <Sign />
    </main>
  );
}
```

Only the **default export** is the page. Helper components like `Sign` are just functions the page uses.
=== task
The Meeple Corner board game café needs its home page in `app/page.jsx`:

1. Make the `h1` show the `cafeName` variable using curly braces (it should read `Meeple Corner`).
2. Inside the `ul`, use `games.map()` to render one `li` per game with `key={game.id}`. Each `li` shows the name and players like this: `Azul (2-4 players)`.
3. Add a component called `OpeningTimes` in the same file that returns `<footer>Open daily from 10:00</footer>`, and render it below the list.
=== hint
Write `<li key={game.id}>{game.name} ({game.players} players)</li>` inside the map, and use `<OpeningTimes />` after `</ul>`.
=== starter
const cafeName = "Meeple Corner";

const games = [
  { id: 1, name: "Azul", players: "2-4" },
  { id: 2, name: "Carcassonne", players: "2-5" },
  { id: 3, name: "Codenames", players: "4-8" },
  { id: 4, name: "Patchwork", players: "2" },
];

// Add the OpeningTimes component here

export default function Home() {
  return (
    <main>
      <h1>Welcome</h1>
      <ul>
        {/* One li per game */}
      </ul>
    </main>
  );
}
=== solution
const cafeName = "Meeple Corner";

const games = [
  { id: 1, name: "Azul", players: "2-4" },
  { id: 2, name: "Carcassonne", players: "2-5" },
  { id: 3, name: "Codenames", players: "4-8" },
  { id: 4, name: "Patchwork", players: "2" },
];

function OpeningTimes() {
  return <footer>Open daily from 10:00</footer>;
}

export default function Home() {
  return (
    <main>
      <h1>{cafeName}</h1>
      <ul>
        {games.map((game) => (
          <li key={game.id}>
            {game.name} ({game.players} players)
          </li>
        ))}
      </ul>
      <OpeningTimes />
    </main>
  );
}
=== tests
expr | The heading shows the café name | $text("h1") === "Meeple Corner"
expr | There is one li per game | $$("ul li").length === 4
expr | Each li shows the name and players | $text("li") === "Azul (2-4 players)" && $text("li:last-child") === "Patchwork (2 players)"
expr | OpeningTimes renders a footer below the list | $text("ul + footer") === "Open daily from 10:00"
code | The list items use game.id as key | /key=\{\s*game\.id\s*\}/
