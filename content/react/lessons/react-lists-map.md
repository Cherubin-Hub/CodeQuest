---
title: Turning Arrays into Lists
kind: theory_practice
---
=== theory
Most apps show lists: songs, messages, high scores. You could type every `<li>` by hand, but the data usually lives in an **array**, and the list should follow it automatically.

JSX can render an array of elements, so you can use the array method `map` to turn each item into an element:

```jsx
function Toppings() {
  const toppings = ["Cheese", "Olives", "Mushrooms"];
  return (
    <ul>
      {toppings.map((topping) => (
        <li key={topping}>{topping}</li>
      ))}
    </ul>
  );
}
```

`map` runs the arrow function once per item and returns a new array of `<li>` elements, which React draws in order. Add or remove an item in the array, press **Run**, and the Preview updates by itself.

Don't worry about `key` yet: it's a little label React needs for list items, and the next lesson is all about it. For now, use the item itself.
=== task
Finish the `SongList` component. It receives a `songs` prop (an array of strings).

Return a `<ul>` with one `<li>` per song, showing the song's name. Use `songs.map(...)` and give each `<li>` a `key={song}`.

`App` already passes three songs, so the Preview should show three list items.
=== hint
Inside the `<ul>`, write `{songs.map((song) => <li key={song}>{song}</li>)}`.
=== starter
function SongList({ songs }) {
  return (
    <ul>
      {/* Make one <li> for every song */}
      <li>{songs[0]}</li>
    </ul>
  );
}

function App() {
  const songs = ["Neon Nights", "Pixel Rain", "Moon Drive"];
  return <SongList songs={songs} />;
}
=== solution
function SongList({ songs }) {
  return (
    <ul>
      {songs.map((song) => (
        <li key={song}>{song}</li>
      ))}
    </ul>
  );
}

function App() {
  const songs = ["Neon Nights", "Pixel Rain", "Moon Drive"];
  return <SongList songs={songs} />;
}
=== tests
expr | App shows three songs | $$("li").length === 3 && text("li:nth-child(2)") === "Pixel Rain"
expr | Works with a different playlist | (await render(SongList, { songs: ["Lo-fi Loop", "Boss Battle"] }), $$("li").length === 2 && text("li:nth-child(1)") === "Lo-fi Loop" && text("li:nth-child(2)") === "Boss Battle")
expr | An empty array gives an empty list | (await render(SongList, { songs: [] }), $("ul") !== null && $$("li").length === 0)
code | Uses map | /\.map\(/
