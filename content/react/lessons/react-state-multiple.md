---
title: Several State Variables
kind: theory_practice
---
=== theory
A component can call `useState` as many times as it needs. Each call creates its own independent piece of state with its own setter:

```jsx
import { useState } from "react";

function App() {
  const [topping, setTopping] = useState("plain");
  const [scoops, setScoops] = useState(1);

  return (
    <div>
      <p>{scoops} scoop(s), {topping}</p>
      <button onClick={() => setScoops(scoops + 1)}>More</button>
      <button onClick={() => setTopping("sprinkles")}>Sprinkles</button>
    </div>
  );
}
```

Changing `scoops` leaves `topping` alone, and vice versa. A good rule: give each value that can change on its own its own `useState`.

One important rule for hooks: call them at the **top level** of your component, never inside an `if`, a loop or a handler.
=== task
Finish the sneaker designer. The `size` state (starting at `40`) is done, but the color is hard-coded.

1. Add a second state variable `color` that starts as `"white"`.
2. The paragraph shows `Size {size} in {color}`, e.g. `Size 40 in white`.
3. Keep the `Bigger` and `Smaller` buttons (they change size by 1), and add two buttons after them: `Black` sets the color to `"black"`, `Lime` sets it to `"lime"`.
=== hint
`const [color, setColor] = useState("white");` and `onClick={() => setColor("lime")}`. Use `{color}` in the paragraph.
=== starter
import { useState } from "react";

function App() {
  const [size, setSize] = useState(40);
  // Add the color state here

  return (
    <div>
      <h2>Design Your Sneaker</h2>
      <p>Size {size} in white</p>
      <button onClick={() => setSize(size + 1)}>Bigger</button>
      <button onClick={() => setSize(size - 1)}>Smaller</button>
      {/* Add the Black and Lime buttons here */}
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [size, setSize] = useState(40);
  const [color, setColor] = useState("white");

  return (
    <div>
      <h2>Design Your Sneaker</h2>
      <p>Size {size} in {color}</p>
      <button onClick={() => setSize(size + 1)}>Bigger</button>
      <button onClick={() => setSize(size - 1)}>Smaller</button>
      <button onClick={() => setColor("black")}>Black</button>
      <button onClick={() => setColor("lime")}>Lime</button>
    </div>
  );
}
=== tests
expr | Starts as Size 40 in white | text("p") === "Size 40 in white"
expr | Lime changes only the color | (await click($$("button")[3]), text("p") === "Size 40 in lime")
expr | Size and color change independently | (await click($$("button")[0]), await click($$("button")[0]), await click($$("button")[2]), await click($$("button")[1]), text("p") === "Size 41 in black")
code | Uses two useState calls | /useState\([\s\S]*useState\(/
