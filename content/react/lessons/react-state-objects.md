---
title: Objects in State
kind: theory_practice
---
=== theory
State can hold a whole object, like a hero with several stats:

```jsx
const [hero, setHero] = useState({ name: "Nova", hp: 100, gold: 20 });
```

Here's the golden rule: **never change state directly**. Writing `hero.hp -= 10` edits the old object, and when you pass that same object back to `setHero`, React sees nothing new and skips the redraw.

Instead, make a **copy** with the spread syntax and override just the field that changes:

```jsx
setHero({ ...hero, hp: hero.hp - 10 });
```

`...hero` copies `name`, `hp` and `gold` into a brand-new object, then `hp:` replaces the old value. The other fields come along untouched.
=== task
The **Take hit** button in the starter mutates the hero, so the Preview never updates. Fix it, then finish **Find gold**:

1. `takeHit` must lower `hp` by `10` by passing a **new** object to `setHero` (use `...hero`).
2. `findGold` must raise `gold` by `5` the same way.

The paragraphs should keep showing `HP: <hp>` and `Gold: <gold>`, and the name in the `<h2>` must not change.
=== hint
`setHero({ ...hero, gold: hero.gold + 5 });`
=== starter
import { useState } from "react";

function App() {
  const [hero, setHero] = useState({ name: "Nova", hp: 100, gold: 20 });

  function takeHit() {
    // This changes the old object, so React doesn't redraw. Fix it!
    hero.hp -= 10;
    setHero(hero);
  }

  function findGold() {
    // ...
  }

  return (
    <div>
      <h2>{hero.name}</h2>
      <p className="hp">HP: {hero.hp}</p>
      <p className="gold">Gold: {hero.gold}</p>
      <button className="hit" onClick={takeHit}>Take hit</button>
      <button className="loot" onClick={findGold}>Find gold</button>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [hero, setHero] = useState({ name: "Nova", hp: 100, gold: 20 });

  function takeHit() {
    setHero({ ...hero, hp: hero.hp - 10 });
  }

  function findGold() {
    setHero({ ...hero, gold: hero.gold + 5 });
  }

  return (
    <div>
      <h2>{hero.name}</h2>
      <p className="hp">HP: {hero.hp}</p>
      <p className="gold">Gold: {hero.gold}</p>
      <button className="hit" onClick={takeHit}>Take hit</button>
      <button className="loot" onClick={findGold}>Find gold</button>
    </div>
  );
}
=== tests
expr | Take hit lowers HP by 10 each time | (await click(".hit"), await click(".hit"), text(".hp") === "HP: 80")
expr | Find gold adds 5 gold | (await click(".loot"), text(".gold") === "Gold: 25")
expr | Other fields stay the same | (await click(".hit"), await click(".loot"), text("h2") === "Nova" && text(".hp") === "HP: 90" && text(".gold") === "Gold: 25")
code | Copies the hero with spread | /\.\.\.hero/
nocode | Doesn't mutate the hero | /hero\.\w+\s*(-=|\+=|=[^=])/
