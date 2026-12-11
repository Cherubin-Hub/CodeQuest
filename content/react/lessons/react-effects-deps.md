---
title: Effect Dependencies
kind: theory_practice
---
=== theory
Running an effect after *every* render is often wasteful. The second argument to `useEffect`, the **dependency array**, tells React when the effect really needs to run:

```jsx
useEffect(() => {
  console.log("Shop opened");
}, []); // [] = only after mounting; cleanup runs on unmount

useEffect(() => {
  console.log(`Flavor changed to ${flavor}`);
}, [flavor]); // first render + whenever flavor changes
```

| Second argument | When the effect runs |
| --- | --- |
| *(none)* | after every render |
| `[]` | after mounting; cleanup runs on unmount |
| `[a, b]` | first render, then whenever `a` or `b` changed |

React compares each value in the array with the one from the previous render. If nothing changed, the effect is skipped. Other state changes (like a volume counter) re-render the component but won't re-run an effect that doesn't list them.

Open the **Console** tab after clicking around to see when each effect fires.

Development Strict Mode can run an extra setup → cleanup → setup cycle to check that synchronization is reversible. Empty dependencies do not guarantee that setup runs only once for the lifetime of an application. List every reactive dependency; calculate derived render values without an effect.
=== task
This music player logs too much: both effects run after every render. Fix them with dependency arrays:

1. The effect that logs `Player ready` uses an empty dependency array and runs on mount (once in this sandbox, which does not enable Strict Mode by default).
2. The effect that logs `Now playing: <song>` must run after the first render and then **only when `song` changes** (not when the volume changes).

Keep the buttons (`#lofi`, `#synth`, `#vol`) and the paragraphs as they are.
=== hint
Add `[]` as the second argument of the first effect, and `[song]` to the second one.
=== starter
import { useState, useEffect } from "react";

function App() {
  const [song, setSong] = useState("Lo-fi Beats");
  const [volume, setVolume] = useState(5);

  // Add dependency arrays to both effects
  useEffect(() => {
    console.log("Player ready");
  });

  useEffect(() => {
    console.log(`Now playing: ${song}`);
  });

  return (
    <div>
      <p id="now">Now playing: {song}</p>
      <p id="volume">Volume: {volume}</p>
      <button id="lofi" onClick={() => setSong("Lo-fi Beats")}>
        Lo-fi Beats
      </button>
      <button id="synth" onClick={() => setSong("Synthwave")}>
        Synthwave
      </button>
      <button id="vol" onClick={() => setVolume(volume + 1)}>
        Volume up
      </button>
    </div>
  );
}
=== solution
import { useState, useEffect } from "react";

function App() {
  const [song, setSong] = useState("Lo-fi Beats");
  const [volume, setVolume] = useState(5);

  useEffect(() => {
    console.log("Player ready");
  }, []);

  useEffect(() => {
    console.log(`Now playing: ${song}`);
  }, [song]);

  return (
    <div>
      <p id="now">Now playing: {song}</p>
      <p id="volume">Volume: {volume}</p>
      <button id="lofi" onClick={() => setSong("Lo-fi Beats")}>
        Lo-fi Beats
      </button>
      <button id="synth" onClick={() => setSong("Synthwave")}>
        Synthwave
      </button>
      <button id="vol" onClick={() => setVolume(volume + 1)}>
        Volume up
      </button>
    </div>
  );
}
=== tests
expr | Both effects run after the first render | logs().join("|") === "Player ready|Now playing: Lo-fi Beats"
expr | Changing the volume runs no effect | (await click("#vol"), await click("#vol"), text("#volume") === "Volume: 7" && logs().length === 2)
expr | Changing the song re-runs only the song effect | (await click("#synth"), logs().join("|") === "Player ready|Now playing: Lo-fi Beats|Now playing: Synthwave")
code | Uses an empty dependency array | /\},\s*\[\s*\]\s*\)/
code | Lists song as a dependency | /\[\s*song\s*\]/
