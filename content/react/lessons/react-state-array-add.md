---
title: Adding to an Array
kind: theory_practice
---
=== theory
Arrays in state follow the same rule as objects: **don't change the old one, make a new one**.

`push` changes the original array in place. React compares the old and new values, sees the very same array, and decides nothing happened. So instead, spread the old items into a fresh array and put the new item where you want it:

```jsx
setSongs([...songs, "Midnight Arcade"]);   // add to the end
setSongs(["Midnight Arcade", ...songs]);   // add to the start
```

A new array means React notices the change and redraws the list. Watch the playlist grow in the Preview!
=== task
The starter uses `push`, so the playlist never updates. Rewrite `addSong` so that:

1. it adds the text from the input (`draft`) to the **end** of `songs` using `[...songs, draft]`,
2. it then clears the input (sets `draft` to `""`),
3. it does nothing if the input is empty or only spaces.

Don't use `push`.
=== hint
Start with `if (draft.trim() === "") return;`, then call `setSongs` with a new array and `setDraft("")`.
=== starter
import { useState } from "react";

function App() {
  const [songs, setSongs] = useState(["Neon Nights", "Lo-fi Rain"]);
  const [draft, setDraft] = useState("");

  function addSong() {
    // push changes the old array, so React doesn't redraw. Fix it!
    songs.push(draft);
    setSongs(songs);
  }

  return (
    <div>
      <h2>My Playlist</h2>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      <button onClick={addSong}>Add song</button>
      <ul>
        {songs.map((song) => (
          <li key={song}>{song}</li>
        ))}
      </ul>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [songs, setSongs] = useState(["Neon Nights", "Lo-fi Rain"]);
  const [draft, setDraft] = useState("");

  function addSong() {
    if (draft.trim() === "") return;
    setSongs([...songs, draft]);
    setDraft("");
  }

  return (
    <div>
      <h2>My Playlist</h2>
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
      <button onClick={addSong}>Add song</button>
      <ul>
        {songs.map((song) => (
          <li key={song}>{song}</li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Adds the song to the end | (await type("input", "Pixel Sunrise"), await click("button"), $$("li").length === 3 && text("li:nth-child(3)") === "Pixel Sunrise")
expr | Adds several songs in order | (await type("input", "Bass Drop"), await click("button"), await type("input", "Starlight"), await click("button"), $$("li").length === 4 && text("li:nth-child(3)") === "Bass Drop" && text("li:nth-child(4)") === "Starlight")
expr | Clears the input after adding | (await type("input", "Echo"), await click("button"), $("input").value === "")
expr | Ignores an empty input | (await click("button"), $$("li").length === 2)
nocode | Doesn't use push | /\.push\(/
