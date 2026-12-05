---
title: Recap: Forms
kind: mastery
---
=== theory
Forms in React, in a nutshell:

- **Text inputs** and **selects**: `value={state}` plus `onChange` reading `e.target.value`.
- **Checkboxes**: `checked={state}` plus `onChange` reading `e.target.checked`.
- **Submitting**: `onSubmit` on the `<form>`, call `e.preventDefault()`, use the state, then reset it.

Now combine all of them in one order form!
=== task
Build the smoothie bar order form. Inside the `<form>`, in this order:

1. `<input type="text">` controlled by a `name` state (starts `""`).
2. `<select>` controlled by a `fruit` state (starts `"Mango"`) with options `Mango`, `Berry` and `Banana` (value = text).
3. `<input type="checkbox">` controlled by a `protein` state (starts `false`).
4. A `<button>` with the text `Order`.

On submit: call `e.preventDefault()`, then set a `receipt` state to `{fruit} smoothie for {name}`, adding ` with protein` at the end when the box is checked. For example `Berry smoothie for Kai with protein` or `Mango smoothie for Jo`. Then clear the name input. Show the receipt in a `<p className="receipt">` only when it isn't empty.
=== hint
Build the text with a ternary: `` `${fruit} smoothie for ${name}${protein ? " with protein" : ""}` ``.
=== starter
import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [receipt, setReceipt] = useState("");
  // Add fruit and protein state here

  // Write handleSubmit here

  return (
    <div>
      <h2>Smoothie Bar</h2>
      <form>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {/* Add the select, the checkbox and the Order button */}
      </form>
    </div>
  );
}
=== solution
import { useState } from "react";

function App() {
  const [name, setName] = useState("");
  const [receipt, setReceipt] = useState("");
  const [fruit, setFruit] = useState("Mango");
  const [protein, setProtein] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setReceipt(`${fruit} smoothie for ${name}${protein ? " with protein" : ""}`);
    setName("");
  }

  return (
    <div>
      <h2>Smoothie Bar</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select value={fruit} onChange={(e) => setFruit(e.target.value)}>
          <option value="Mango">Mango</option>
          <option value="Berry">Berry</option>
          <option value="Banana">Banana</option>
        </select>
        <label>
          <input
            type="checkbox"
            checked={protein}
            onChange={(e) => setProtein(e.target.checked)}
          />
          Add protein
        </label>
        <button>Order</button>
      </form>
      {receipt && <p className="receipt">{receipt}</p>}
    </div>
  );
}
=== tests
expr | No receipt before ordering | $(".receipt") === null && $("select").value === "Mango" && $("input[type=checkbox]").checked === false
expr | Default order for Jo | (await type("input[type=text]", "Jo"), await submit(), text(".receipt") === "Mango smoothie for Jo")
expr | Berry with protein for Kai | (await type("input[type=text]", "Kai"), await type("select", "Berry"), await click("input[type=checkbox]"), await submit(), text(".receipt") === "Berry smoothie for Kai with protein")
expr | Submitting prevents reload and clears the name | (await type("input[type=text]", "Ada"), (await submit()).defaultPrevented && $("input[type=text]").value === "")
expr | Has an Order button | text("button") === "Order"
