---
title: Named Event Handlers
kind: theory_practice
---
=== theory
Inline arrows are handy for one-liners. When a handler does more, give it a name and define it **inside** your component. By convention, handler names start with `handle`:

```jsx
function App() {
  function handleRing() {
    console.log("Ding ding!");
  }

  return <button onClick={handleRing}>Ring bell</button>;
}
```

Look closely: it's `onClick={handleRing}`, **without** parentheses. You are handing the function to React so it can call it later.

A very common bug is writing `onClick={handleRing()}`. The parentheses *call* the function right away, while the page is being drawn, and give React its return value (`undefined`) instead of a function. The message appears once on load, and clicks do nothing.
=== task
The café app has that bug: `Latte ordered` is logged as soon as the page loads, and clicking does nothing.

1. Fix the `Order Latte` button so it passes `handleLatte` to `onClick` instead of calling it.
2. Add a named handler `handleTea` inside `App` that logs `Tea ordered`.
3. Add a second button `Order Tea` (after the first one) that uses `onClick={handleTea}`.

Nothing should be logged until a button is clicked.
=== hint
Remove the `()` after `handleLatte` in the JSX. Write `function handleTea() { ... }` next to `handleLatte`.
=== starter
function App() {
  function handleLatte() {
    console.log("Latte ordered");
  }

  // Add handleTea here

  return (
    <div>
      <h2>Moon Bean Café</h2>
      <button onClick={handleLatte()}>Order Latte</button>
    </div>
  );
}
=== solution
function App() {
  function handleLatte() {
    console.log("Latte ordered");
  }

  function handleTea() {
    console.log("Tea ordered");
  }

  return (
    <div>
      <h2>Moon Bean Café</h2>
      <button onClick={handleLatte}>Order Latte</button>
      <button onClick={handleTea}>Order Tea</button>
    </div>
  );
}
=== tests
code | Passes the handlers without calling them | /onClick=\{handleLatte\}[\s\S]*onClick=\{handleTea\}/
expr | Nothing is logged on load | logs().length === 0
expr | Order Latte logs Latte ordered | (await click($$("button")[0]), logs().join("|") === "Latte ordered")
expr | Order Tea logs Tea ordered | text($$("button")[1]) === "Order Tea" && (await click($$("button")[1]), logs().join("|") === "Tea ordered")
