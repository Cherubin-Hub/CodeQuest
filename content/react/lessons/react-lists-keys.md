---
title: Keys for List Items
kind: theory_practice
---
=== theory
When a list changes (an item is added, removed or moved), React needs to tell the items apart so it updates the right one. That's what the `key` attribute is for: a **unique, stable label** for each item among its siblings.

The best key is an id that comes with your data:

```jsx
const ships = [
  { id: "s1", name: "Comet" },
  { id: "s2", name: "Nebula" },
];

<ul>
  {ships.map((ship) => (
    <li key={ship.id}>{ship.name}</li>
  ))}
</ul>
```

A few rules:

- Keys must be unique among siblings (two lists may reuse the same ids).
- Avoid the array index (`key={index}`) when items can be reordered or removed: the index stays, but the item behind it changes.
- `key` is for React only. Your component doesn't receive it as a prop.

If you forget a key, React prints a warning in the **Console** tab.
=== task
Finish the `ScoreList` component. It receives `scores`: an array of objects like `{ id: "a1", player: "Zed", points: 900 }`.

Return an `<ol>` with one `<li>` per score showing `Player: points`, for example `Zed: 900`.

Give each `<li>` a key from the score's `id` (not the array index).
=== hint
`<li key={score.id}>{score.player}: {score.points}</li>`
=== starter
function ScoreList({ scores }) {
  return (
    <ol>
      {/* Add a key from the id */}
      {scores.map((score) => (
        <li>{score.player}</li>
      ))}
    </ol>
  );
}

function App() {
  const scores = [
    { id: "a1", player: "Zed", points: 900 },
    { id: "b7", player: "Ivy", points: 750 },
    { id: "c3", player: "Rook", points: 420 },
  ];
  return <ScoreList scores={scores} />;
}
=== solution
function ScoreList({ scores }) {
  return (
    <ol>
      {scores.map((score) => (
        <li key={score.id}>
          {score.player}: {score.points}
        </li>
      ))}
    </ol>
  );
}

function App() {
  const scores = [
    { id: "a1", player: "Zed", points: 900 },
    { id: "b7", player: "Ivy", points: 750 },
    { id: "c3", player: "Rook", points: 420 },
  ];
  return <ScoreList scores={scores} />;
}
=== tests
expr | App shows three scores | $$("ol > li").length === 3 && text("li:nth-child(1)") === "Zed: 900" && text("li:nth-child(3)") === "Rook: 420"
expr | Works with other scores | (await render(ScoreList, { scores: [{ id: "x9", player: "Nova", points: 1200 }] }), $$("li").length === 1 && text("li") === "Nova: 1200")
code | Uses the id as the key | /key=\{\s*\w+\.id\s*\}/
nocode | Doesn't use the index as the key | /key=\{\s*(i|idx|index)\s*\}/
