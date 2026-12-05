---
title: Recap: Events
kind: mastery
---
=== theory
Quick recap of events in React:

- Attach handlers with camelCase props like `onClick`, `onChange` and `onSubmit`.
- Pass a **function**: `onClick={handleClick}`, not `onClick={handleClick()}`.
- To pass a value, wrap the call in an arrow: `onClick={() => pick(item)}`.
- Handlers receive an event object: `e.target.value` reads an input, `e.preventDefault()` stops a form reload.

Let's wire up a playlist!
=== task
Build the playlist controls in `App`:

1. Render the `tracks` array as a `<ul>` with one `<li>` per track (use `.map` and `key={track}`). Each `<li>` contains a `<button>` showing the track name.
2. Clicking a track's button calls `play(track)`, which logs `Now playing: ` plus the track name (for example `Now playing: Pixel Rain`).
3. Write a named handler `handleSearch(e)` that logs `Searching: ` plus the input's current value, and attach it to the `<input>` with `onChange={handleSearch}`.
=== hint
Inside the map: `<li key={track}><button onClick={() => play(track)}>{track}</button></li>`.
=== starter
const tracks = ["Neon Nights", "Pixel Rain", "Lo-fi Lagoon", "Starlight Bus"];

function App() {
  function play(track) {
    console.log(`Now playing: ${track}`);
  }

  // Write handleSearch here

  return (
    <div>
      <h2>Night Drive Playlist</h2>
      <input placeholder="Search tracks" />
      <ul>
        {/* One <li> with a <button> per track */}
      </ul>
    </div>
  );
}
=== solution
const tracks = ["Neon Nights", "Pixel Rain", "Lo-fi Lagoon", "Starlight Bus"];

function App() {
  function play(track) {
    console.log(`Now playing: ${track}`);
  }

  function handleSearch(e) {
    console.log(`Searching: ${e.target.value}`);
  }

  return (
    <div>
      <h2>Night Drive Playlist</h2>
      <input placeholder="Search tracks" onChange={handleSearch} />
      <ul>
        {tracks.map((track) => (
          <li key={track}>
            <button onClick={() => play(track)}>{track}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | One button per track inside an li | $$("li button").length === 4 && text("li:nth-child(1) button") === "Neon Nights"
expr | Clicking the third track plays it | (await click("li:nth-child(3) button"), logs().join("|") === "Now playing: Lo-fi Lagoon")
expr | Typing logs the search text | (await type("input", "rain"), logs().includes("Searching: rain"))
code | Uses map with keys | /\.map\([\s\S]*key=\{/
code | Attaches handleSearch to onChange | /onChange=\{handleSearch\}/
