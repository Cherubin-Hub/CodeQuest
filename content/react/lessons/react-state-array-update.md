---
title: Updating an Item in an Array
kind: theory_practice
---
=== theory
What if one item in the array needs to change, like one player's arcade score? Combine the two tricks you know: `map` over the array to build a new one, and use the object spread for the item that changes.

```jsx
setPlayers(players.map((player) =>
  player.id === id
    ? { ...player, score: player.score + 10 }
    : player
));
```

For the matching player you return a **new** object with the bigger score. Every other player is returned as it is. The result is a brand-new array, so React redraws, and nothing old was mutated.
=== task
The starter finds the player and changes their score directly, so the Preview never updates. Rewrite `addPoints(id)` so it uses `players.map` and returns a new object `{ ...player, score: player.score + 10 }` for the matching player.

Each row already shows the name in `.name`, the score in `.score` and a `+10` button.
=== hint
Inside `map`, use a ternary: matching id → a copied object with the new score, otherwise → the same player.
=== starter
import { useState } from "react";

const startingPlayers = [
  { id: 1, name: "Pixel", score: 120 },
  { id: 2, name: "Blip", score: 90 },
  { id: 3, name: "Zed", score: 45 },
];

function App() {
  const [players, setPlayers] = useState(startingPlayers);

  function addPoints(id) {
    // This mutates a player object. Fix it with map and spread!
    const player = players.find((p) => p.id === id);
    player.score += 10;
    setPlayers(players);
  }

  return (
    <div>
      <h2>Arcade Scores</h2>
      <ul>
        {players.map((player) => (
          <li key={player.id}>
            <span className="name">{player.name}</span>{" "}
            <span className="score">{player.score}</span>{" "}
            <button onClick={() => addPoints(player.id)}>+10</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== solution
import { useState } from "react";

const startingPlayers = [
  { id: 1, name: "Pixel", score: 120 },
  { id: 2, name: "Blip", score: 90 },
  { id: 3, name: "Zed", score: 45 },
];

function App() {
  const [players, setPlayers] = useState(startingPlayers);

  function addPoints(id) {
    setPlayers(
      players.map((player) =>
        player.id === id ? { ...player, score: player.score + 10 } : player
      )
    );
  }

  return (
    <div>
      <h2>Arcade Scores</h2>
      <ul>
        {players.map((player) => (
          <li key={player.id}>
            <span className="name">{player.name}</span>{" "}
            <span className="score">{player.score}</span>{" "}
            <button onClick={() => addPoints(player.id)}>+10</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Clicking +10 raises that player's score | (await click("li:nth-child(2) button"), await click("li:nth-child(2) button"), text("li:nth-child(2) .score") === "110")
expr | Other players' scores don't change | (await click("li:nth-child(3) button"), text("li:nth-child(1) .score") === "120" && text("li:nth-child(2) .score") === "90" && text("li:nth-child(3) .score") === "55")
expr | Names stay the same | (await click("li:nth-child(1) button"), text("li:nth-child(1) .name") === "Pixel" && text("li:nth-child(1) .score") === "130")
code | Copies the player with spread | /\.\.\.\w+/
nocode | Doesn't mutate the score | /\.score\s*(\+=|-=|=[^=])/
