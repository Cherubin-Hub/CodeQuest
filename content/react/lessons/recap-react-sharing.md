---
title: Recap: Sharing State
kind: mastery
---
=== theory
When several components need the same data, **lift the state** to their closest common parent and pass it down as props. Children report events back through **callback props** like `onToggle`, and the parent updates its state. Anything you can calculate from that state, such as a count, should be **derived** during render instead of stored twice. One source of truth, many happy components!
=== task
Build a café favorites menu:

1. Finish `DrinkRow({ drink, onToggleStar })`. It renders an `<li>` with a `<span>` showing `drink.name` and a `<button>` whose text is `Unstar` when `drink.starred` is true and `Star` otherwise. Clicking the button calls `onToggleStar(drink.id)`. `DrinkRow` must not use state.
2. In `App`, write `toggleStar(id)` that flips `starred` for that drink (use `map` and spread), and render one `DrinkRow` per drink inside the `<ul>`, passing `onToggleStar={toggleStar}` and a `key`.
3. Derive the number of starred drinks and show it in `<p className="count">Favorites: N</p>`.
=== hint
`const starredCount = drinks.filter((d) => d.starred).length;`
=== starter
import { useState } from "react";

const menu = [
  { id: 1, name: "Matcha Latte", starred: false },
  { id: 2, name: "Iced Mocha", starred: true },
  { id: 3, name: "Chai Tea", starred: false },
];

function DrinkRow({ drink, onToggleStar }) {
  return (
    <li>
      <span>{drink.name}</span>
      {/* add the Star / Unstar button */}
    </li>
  );
}

function App() {
  const [drinks, setDrinks] = useState(menu);

  // ...

  return (
    <div>
      <h2>Café Favorites</h2>
      <ul>
        {/* one DrinkRow per drink */}
      </ul>
      <p className="count">Favorites: ?</p>
    </div>
  );
}
=== solution
import { useState } from "react";

const menu = [
  { id: 1, name: "Matcha Latte", starred: false },
  { id: 2, name: "Iced Mocha", starred: true },
  { id: 3, name: "Chai Tea", starred: false },
];

function DrinkRow({ drink, onToggleStar }) {
  return (
    <li>
      <span>{drink.name}</span>{" "}
      <button onClick={() => onToggleStar(drink.id)}>
        {drink.starred ? "Unstar" : "Star"}
      </button>
    </li>
  );
}

function App() {
  const [drinks, setDrinks] = useState(menu);

  function toggleStar(id) {
    setDrinks(drinks.map((d) => (d.id === id ? { ...d, starred: !d.starred } : d)));
  }

  const starredCount = drinks.filter((d) => d.starred).length;

  return (
    <div>
      <h2>Café Favorites</h2>
      <ul>
        {drinks.map((drink) => (
          <DrinkRow key={drink.id} drink={drink} onToggleStar={toggleStar} />
        ))}
      </ul>
      <p className="count">Favorites: {starredCount}</p>
    </div>
  );
}
=== tests
expr | Lists every drink with the right button | $$("li").length === 3 && text("li:nth-child(1) button") === "Star" && text("li:nth-child(2) button") === "Unstar"
expr | Count starts at 1 | text(".count") === "Favorites: 1"
expr | Starring and unstarring update the count | (await click("li:nth-child(1) button"), await click("li:nth-child(3) button"), text(".count") === "Favorites: 3" && text("li:nth-child(3) button") === "Unstar") && (await click("li:nth-child(2) button"), text(".count") === "Favorites: 2")
expr | DrinkRow reports its id through onToggleStar | (async () => { let got; await render(DrinkRow, { drink: { id: 9, name: "Cold Brew", starred: true }, onToggleStar: (v) => { got = v; } }); await click("button"); return text("span") === "Cold Brew" && text("button") === "Unstar" && got === 9; })()
expr | DrinkRow has no state of its own | !String(DrinkRow).includes("useState")
