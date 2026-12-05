---
title: Building a Counter
kind: theory_practice
---
=== theory
One piece of state can be changed by many different handlers. Each button just calls the setter with the new value it wants:

```jsx
import { useState } from "react";

function App() {
  const [lives, setLives] = useState(3);

  return (
    <div>
      <p>Lives: {lives}</p>
      <button onClick={() => setLives(lives + 1)}>Extra life</button>
      <button onClick={() => setLives(lives - 1)}>Ouch</button>
      <button onClick={() => setLives(3)}>Restart</button>
    </div>
  );
}
```

Notice that you don't touch the `<p>` yourself. You only change the *data* (`lives`), and React works out what on the page needs to change. That's the core idea of React: **the UI is a function of the state**.
=== task
Finish the arcade scoreboard. `score` state already exists and the `+10` button works.

Add two more buttons after it, in this order:

1. `-10` subtracts 10 from the score.
2. `Reset` sets the score back to `0`.

The heading always shows `Score: ` followed by the current score (for example `Score: 20`).
=== hint
`onClick={() => setScore(score - 10)}` and `onClick={() => setScore(0)}`.
=== starter
import { useState } from "react";

function App() {
  const [score, setScore] = useState(0);

  return (
    <div>
      <h2>Score: {score}</h2>
      <button onClick={() => setScore(score + 10)}>+10</button>
      {/* Add the -10 and Reset buttons here */}
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [score, setScore] = useState(0);

  return (
    <div>
      <h2>Score: {score}</h2>
      <button onClick={() => setScore(score + 10)}>+10</button>
      <button onClick={() => setScore(score - 10)}>-10</button>
      <button onClick={() => setScore(0)}>Reset</button>
    </div>
  );
}
=== tests
expr | Buttons are +10, -10, Reset | $$("button").map(b => b.textContent.trim()).join(",") === "+10,-10,Reset"
expr | +10 twice shows Score: 20 | (await click($$("button")[0]), await click($$("button")[0]), text("h2") === "Score: 20")
expr | -10 subtracts | (await click($$("button")[0]), await click($$("button")[1]), await click($$("button")[1]), text("h2") === "Score: -10")
expr | Reset goes back to 0 | (await click($$("button")[0]), await click($$("button")[0]), await click($$("button")[2]), text("h2") === "Score: 0")
