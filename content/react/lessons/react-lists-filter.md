---
title: Filtering Before You Map
kind: theory_practice
---
=== theory
Often you only want *some* items: unread messages, ripe tomatoes, levels you've unlocked. Chain `filter` before `map`: first keep the items you want, then turn them into elements.

```jsx
function UnlockedLevels({ levels }) {
  const unlocked = levels.filter((level) => level.unlocked);

  if (unlocked.length === 0) {
    return <p>Keep playing to unlock levels!</p>;
  }

  return (
    <ul>
      {unlocked.map((level) => (
        <li key={level.id}>{level.name}</li>
      ))}
    </ul>
  );
}
```

Storing the filtered array in a variable (`unlocked`) has a bonus: you can check its `length` and show a friendly **empty message** instead of a blank list. That small touch makes an app feel much more polished.
=== task
Finish the `ShoeList` component. It receives `shoes`: an array of objects like `{ id: 1, name: "Cloud Runner", inStock: true }`.

- Show only the shoes where `inStock` is `true`, as `<li>` items inside a `<ul>`, each showing the shoe's `name` (use the `id` as the key).
- If no shoes are in stock, return a `<p>` with the text `Sold out!` instead of the list.

Use `filter`.
=== hint
`const available = shoes.filter((shoe) => shoe.inStock);` then check `available.length === 0` before mapping.
=== starter
function ShoeList({ shoes }) {
  // Keep only the shoes in stock, and show "Sold out!" if there are none
  return (
    <ul>
      {shoes.map((shoe) => (
        <li key={shoe.id}>{shoe.name}</li>
      ))}
    </ul>
  );
}

function App() {
  const shoes = [
    { id: 1, name: "Cloud Runner", inStock: true },
    { id: 2, name: "Retro High", inStock: false },
    { id: 3, name: "Trail Blazer", inStock: true },
    { id: 4, name: "Court Classic", inStock: false },
  ];
  return <ShoeList shoes={shoes} />;
}
=== solution
function ShoeList({ shoes }) {
  const available = shoes.filter((shoe) => shoe.inStock);

  if (available.length === 0) {
    return <p>Sold out!</p>;
  }

  return (
    <ul>
      {available.map((shoe) => (
        <li key={shoe.id}>{shoe.name}</li>
      ))}
    </ul>
  );
}

function App() {
  const shoes = [
    { id: 1, name: "Cloud Runner", inStock: true },
    { id: 2, name: "Retro High", inStock: false },
    { id: 3, name: "Trail Blazer", inStock: true },
    { id: 4, name: "Court Classic", inStock: false },
  ];
  return <ShoeList shoes={shoes} />;
}
=== tests
expr | App shows only the two shoes in stock | $$("li").length === 2 && text("li:nth-child(1)") === "Cloud Runner" && text("li:nth-child(2)") === "Trail Blazer"
expr | Works with other shoes | (await render(ShoeList, { shoes: [{ id: 7, name: "Sky Jumper", inStock: false }, { id: 8, name: "Night Glide", inStock: true }] }), $$("li").length === 1 && text("li") === "Night Glide")
expr | Shows Sold out! when nothing is in stock | (await render(ShoeList, { shoes: [{ id: 5, name: "Mud Stomper", inStock: false }] }), text("p") === "Sold out!" && $("ul") === null)
code | Uses filter | /\.filter\(/
