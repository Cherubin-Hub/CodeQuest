---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to run your own potion shop! You'll juggle two pieces of state that change together, guard against impossible moves, and show a warning based on the current state. Think about each button carefully before you write it: what must be true for the action to be allowed?
=== task
Build the potion shop in `App`. The `gold` (starting at `12`) and `potions` (starting at `0`) state variables are already there.

Show:

- `<p className="gold">` with `Gold: ` and the gold amount, e.g. `Gold: 12`
- `<p className="potions">` with `Potions: ` and the potion count, e.g. `Potions: 0`
- a button `Brew potion`: costs 5 gold and adds 1 potion, but **only if** you have at least 5 gold (otherwise nothing happens)
- a button `Sell potion`: removes 1 potion and adds 8 gold, but **only if** you have at least 1 potion
- while gold is below 5, a `<p className="warning">` with the text `Not enough gold!` (no warning otherwise)
=== hint
Use an `if` inside each handler, e.g. `if (gold >= 5) { setGold(gold - 5); setPotions(potions + 1); }`. Show the warning with `{gold < 5 && <p ...>}`.
=== starter
import { useState } from "react";

function App() {
  const [gold, setGold] = useState(12);
  const [potions, setPotions] = useState(0);

  // Write handleBrew and handleSell here

  return (
    <div>
      <h2>Bubbling Cauldron</h2>
      <p className="gold">Gold: {gold}</p>
      {/* Potions paragraph, buttons and warning go here */}
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [gold, setGold] = useState(12);
  const [potions, setPotions] = useState(0);

  function handleBrew() {
    if (gold >= 5) {
      setGold(gold - 5);
      setPotions(potions + 1);
    }
  }

  function handleSell() {
    if (potions > 0) {
      setPotions(potions - 1);
      setGold(gold + 8);
    }
  }

  return (
    <div>
      <h2>Bubbling Cauldron</h2>
      <p className="gold">Gold: {gold}</p>
      <p className="potions">Potions: {potions}</p>
      <button onClick={handleBrew}>Brew potion</button>
      <button onClick={handleSell}>Sell potion</button>
      {gold < 5 && <p className="warning">Not enough gold!</p>}
    </div>
  );
}
=== tests
expr | Starts with 12 gold, 0 potions and no warning | text(".gold") === "Gold: 12" && text(".potions") === "Potions: 0" && $(".warning") === null
expr | Brewing twice costs 10 gold and shows the warning | (await click($$("button")[0]), await click($$("button")[0]), text(".gold") === "Gold: 2" && text(".potions") === "Potions: 2" && text(".warning") === "Not enough gold!")
expr | Can't brew without enough gold | (await click($$("button")[0]), await click($$("button")[0]), await click($$("button")[0]), text(".gold") === "Gold: 2" && text(".potions") === "Potions: 2")
expr | Can't sell with no potions | (await click($$("button")[1]), text(".gold") === "Gold: 12" && text(".potions") === "Potions: 0")
expr | Brew then sell earns gold | text($$("button")[1]) === "Sell potion" && (await click($$("button")[0]), await click($$("button")[1]), text(".gold") === "Gold: 15" && text(".potions") === "Potions: 0" && $(".warning") === null)
