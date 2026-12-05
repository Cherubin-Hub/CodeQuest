---
title: Handling Clicks
kind: theory_practice
---
=== theory
So far your components only *show* things. To react to the player, you attach an **event handler**: a function React calls when something happens, like a click.

In JSX you add it as an attribute named `onClick` (camelCase, just like `className`). Its value goes inside `{}` and must be a **function**:

```jsx
function App() {
  return (
    <button onClick={() => console.log("Jump!")}>
      Jump
    </button>
  );
}
```

The arrow function `() => console.log("Jump!")` is not run while the page is drawn. React keeps it and calls it **every time** the button is clicked.

We haven't learned how to change what's on screen yet (that's coming soon with state), so for now our handlers write to the **Console** tab. Run the code, click the button in the Preview, then check the Console.
=== task
Make the `Insert Coin` button log `Coin inserted!` to the console every time it is clicked.

Use an `onClick` attribute with an inline arrow function. Nothing should be logged until the button is clicked.
=== hint
Add `onClick={() => console.log("Coin inserted!")}` to the `<button>` tag.
=== starter
function App() {
  return (
    <div>
      <h2>Retro Arcade</h2>
      {/* Add an onClick to this button */}
      <button>Insert Coin</button>
    </div>
  );
}
=== solution
function App() {
  return (
    <div>
      <h2>Retro Arcade</h2>
      <button onClick={() => console.log("Coin inserted!")}>Insert Coin</button>
    </div>
  );
}
=== tests
code | Uses an onClick attribute | /onClick=\{/
expr | The button still says Insert Coin | text("button") === "Insert Coin"
expr | Nothing is logged before a click | logs().length === 0
expr | Clicking logs Coin inserted! | (await click("button"), logs().includes("Coin inserted!"))
expr | Each click logs again | (await click("button"), await click("button"), logs().filter(l => l === "Coin inserted!").length === 2)
