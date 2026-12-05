---
title: Passing Arguments to Handlers
kind: theory_practice
---
=== theory
Sometimes several buttons do almost the same thing, with one small difference. Instead of writing a handler per button, write **one** function that takes a parameter:

```jsx
function App() {
  function equip(item) {
    console.log("Equipped the " + item);
  }

  return (
    <div>
      <button onClick={() => equip("shield")}>Shield</button>
      <button onClick={() => equip("bow")}>Bow</button>
    </div>
  );
}
```

Why the arrow function? `onClick={equip("shield")}` would *call* `equip` immediately while drawing, just like the bug from the last lesson. Wrapping it as `() => equip("shield")` creates a small new function that React calls on click, and *that* function calls `equip` with the right value.
=== task
In the pet shelter app, the function `choose(pet)` is ready and the `Cat` button already uses it.

Add two more buttons after it, `Dog` and `Owl`, so that clicking them logs `You picked the Dog` and `You picked the Owl`. Both must call `choose` through an inline arrow function, like the `Cat` button.
=== hint
Copy the `Cat` button and change the text and the argument: `onClick={() => choose("Dog")}`.
=== starter
function App() {
  function choose(pet) {
    console.log(`You picked the ${pet}`);
  }

  return (
    <div>
      <h2>Who comes home today?</h2>
      <button onClick={() => choose("Cat")}>Cat</button>
      {/* Add the Dog and Owl buttons here */}
    </div>
  );
}
=== solution
function App() {
  function choose(pet) {
    console.log(`You picked the ${pet}`);
  }

  return (
    <div>
      <h2>Who comes home today?</h2>
      <button onClick={() => choose("Cat")}>Cat</button>
      <button onClick={() => choose("Dog")}>Dog</button>
      <button onClick={() => choose("Owl")}>Owl</button>
    </div>
  );
}
=== tests
expr | There are three buttons: Cat, Dog, Owl | $$("button").map(b => b.textContent.trim()).join(",") === "Cat,Dog,Owl"
expr | Dog logs You picked the Dog | (await click($$("button")[1]), logs().join("|") === "You picked the Dog")
expr | Owl logs You picked the Owl | (await click($$("button")[2]), logs().join("|") === "You picked the Owl")
code | Dog and Owl call choose with an arrow function | /\(\)\s*=>\s*choose\(\s*["'`]Dog["'`]\s*\)[\s\S]*\(\)\s*=>\s*choose\(\s*["'`]Owl["'`]\s*\)/
