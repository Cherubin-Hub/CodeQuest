---
title: Choosing with a Ternary
kind: theory_practice
---
=== theory
Real apps change what they show: a door is locked or open, a player is online or away. In JSX you can't write an `if` statement inside the markup, but you *can* write any JavaScript **expression** inside `{}`. The ternary operator is an expression, so it fits perfectly:

```jsx
function Door({ hasKey }) {
  return <p>{hasKey ? "The door creaks open." : "It's locked tight."}</p>;
}
```

Read it as: *condition* `?` *value if true* `:` *value if false*. React shows exactly one of the two.

A ternary can also pick between whole elements:

```jsx
{hasKey ? <button>Enter</button> : <span>Find the key first</span>}
```

Change the prop passed to the component, press **Run**, and watch the Preview switch between the two versions.
=== task
Finish the `PlayerStatus` component. It receives a `lives` prop (a number).

- If `lives` is greater than `0`, return a `<p>` with the text `Keep playing!`
- Otherwise, return a `<p>` with the text `Game over`

Use a ternary (`? :`) inside the JSX. `App` already renders `<PlayerStatus lives={3} />`.
=== hint
Inside the `<p>`, write `{lives > 0 ? "Keep playing!" : "Game over"}`.
=== starter
function PlayerStatus({ lives }) {
  // Show "Keep playing!" or "Game over" depending on lives
  return <p>Keep playing!</p>;
}

function App() {
  return <PlayerStatus lives={3} />;
}
=== solution
function PlayerStatus({ lives }) {
  return <p>{lives > 0 ? "Keep playing!" : "Game over"}</p>;
}

function App() {
  return <PlayerStatus lives={3} />;
}
=== tests
expr | App shows Keep playing! with 3 lives | text("p") === "Keep playing!"
expr | 1 life still says Keep playing! | (await render(PlayerStatus, { lives: 1 }), text("p") === "Keep playing!")
expr | 0 lives says Game over | (await render(PlayerStatus, { lives: 0 }), text("p") === "Game over")
code | Uses a ternary | /\?[\s\S]*:/
