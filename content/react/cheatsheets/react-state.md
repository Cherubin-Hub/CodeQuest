## Create state
```jsx
import { useState } from "react";

function App() {
  const [coins, setCoins] = useState(0); // value, setter, initial value
  return <p>Coins: {coins}</p>;
}
```

## Update state
```jsx
<button onClick={() => setCoins(coins + 1)}>Collect</button>
<button onClick={() => setCoins(0)}>Reset</button>
```

## Toggle a boolean
```jsx
const [open, setOpen] = useState(false);
<button onClick={() => setOpen(!open)}>{open ? "Close" : "Open"}</button>
{open && <p>Surprise!</p>}
```

## Several pieces of state
```jsx
const [name, setName] = useState("Pip");
const [level, setLevel] = useState(1);
```

## Updater function
```jsx
setCoins((c) => c + 1);
setCoins((c) => c + 1); // +2 in total
```
Use it when the new value depends on the old one, especially for several updates in a row.

## Rules
| Do | Don't |
|---|---|
| change state with the setter | `coins = 5` or `coins++` |
| call `useState` at the top of the component | call it inside `if`, loops or handlers |
| expect the new value on the next render | read the new value right after `setCoins` |

## Snapshots and hook rules
State setters queue a later render. When queuing dependent updates, use separate pure updaters: `setCount(n => n + 1)`. Declare ordinary hooks before early returns. Pass event handlers as functions, rather than calling them while rendering.
