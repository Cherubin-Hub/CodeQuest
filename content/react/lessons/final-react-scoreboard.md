---
title: Final: Arcade Scoreboard
kind: mastery
xp: 40
gems: 10
---
=== theory
The arcade's high-score screen is broken, and the owner has asked you to rebuild it. Players gain and lose points live, and the board must re-sort itself after every change.

You'll need state holding an array of objects, immutable updates with `map`, and a **sorted copy** for display. Remember that `sort` changes the array it's called on, so copy first: `[...players].sort(...)`. Good luck, champion!
=== task
Build the scoreboard in `App`, starting from the `startingPlayers` data:

1. Keep the players in state.
2. Render a `<ul>` with one `<li className="player">` per player (key = `id`), **sorted by score, highest first**. Each `<li>` contains `<span className="name">`, `<span className="score">` (just the number), a `<button className="plus">` with text `+` and a `<button className="minus">` with text `-`.
3. `+` adds 1 to that player's score, `-` subtracts 1, but a score never goes below `0`.
4. Above the list, an `<h2>` shows `Leader: <name of the top player>`, e.g. `Leader: Blaze`.

Don't sort or change the state array directly.
=== hint
Compute `const ranked = [...players].sort((a, b) => b.score - a.score);` during render, and use `Math.max(0, p.score - 1)` for the minus button.
=== starter
import { useState } from "react";

const startingPlayers = [
  { id: 1, name: "Nova", score: 5 },
  { id: 2, name: "Blaze", score: 8 },
  { id: 3, name: "Pixel", score: 2 },
];

function App() {
  // ...
  return (
    <div>
      <h2>Leader: ?</h2>
    </div>
  );
}
=== solution
import { useState } from "react";

const startingPlayers = [
  { id: 1, name: "Nova", score: 5 },
  { id: 2, name: "Blaze", score: 8 },
  { id: 3, name: "Pixel", score: 2 },
];

function App() {
  const [players, setPlayers] = useState(startingPlayers);

  function changeScore(id, amount) {
    setPlayers(
      players.map((p) => (p.id === id ? { ...p, score: Math.max(0, p.score + amount) } : p))
    );
  }

  const ranked = [...players].sort((a, b) => b.score - a.score);

  return (
    <div>
      <h2>Leader: {ranked[0].name}</h2>
      <ul>
        {ranked.map((p) => (
          <li key={p.id} className="player">
            <span className="name">{p.name}</span>
            <span className="score">{p.score}</span>
            <button className="plus" onClick={() => changeScore(p.id, 1)}>+</button>
            <button className="minus" onClick={() => changeScore(p.id, -1)}>-</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Sorted highest first | $$(".player .name").map((el) => el.textContent).join(",") === "Blaze,Nova,Pixel" && text(".player .score") === "8" && text("h2") === "Leader: Blaze"
expr | Plus moves a player up the board | (async () => { const row = (n) => $$(".player").find((li) => text(li.querySelector(".name")) === n); for (let i = 0; i < 7; i++) await click(row("Pixel").querySelector(".plus")); return text(row("Pixel").querySelector(".score")) === "9" && text(".player .name") === "Pixel" && text("h2") === "Leader: Pixel"; })()
expr | Minus moves a player down | (async () => { const row = (n) => $$(".player").find((li) => text(li.querySelector(".name")) === n); for (let i = 0; i < 4; i++) await click(row("Blaze").querySelector(".minus")); return $$(".player .name").map((el) => el.textContent).join(",") === "Nova,Blaze,Pixel" && text("h2") === "Leader: Nova"; })()
expr | Scores never go below 0 | (async () => { const row = (n) => $$(".player").find((li) => text(li.querySelector(".name")) === n); for (let i = 0; i < 4; i++) await click(row("Pixel").querySelector(".minus")); return text(row("Pixel").querySelector(".score")) === "0"; })()
nocode | Doesn't sort the state array in place | /players\.sort\(/
