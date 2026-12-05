---
title: Mastery Challenge
kind: mastery
---
=== theory
You now know how to pass strings, numbers, arrays and objects as props, set defaults, and wrap content with `children`. Let's use them all to build a menu for a tiny ramen bar. Each piece is small; the trick is wiring them together exactly as described.
=== task
Build these components:

1. `MenuItem` destructures `dish`, `price` (a number) and `spicy` with a default of `0`. It returns an `<li>` that reads the dish, then `: $`, then the price, then ` - spice ` and the spicy value. For example `<MenuItem dish="Miso Ramen" price={12} spicy={2} />` shows `Miso Ramen: $12 - spice 2`, and without `spicy` it shows `... - spice 0`.
2. `Menu` destructures `title` and `children` and returns a `<div>` with `className` `menu` containing an `<h2>` with the `title` and a `<ul>` that holds the `children`.
3. `App` returns a `<Menu>` with `title` `Ramen Bar`, wrapping three `MenuItem`s in this order:
   - `Miso Ramen`, price `12`, spicy `2`
   - `Tonkotsu`, price `14`, spicy `1`
   - `Veggie Shio`, price `11`, no spicy prop

Pass the prices and spice levels as numbers.
=== hint
Inside `Menu`: `<ul>{children}</ul>`. Inside `MenuItem`: `{dish}: ${price} - spice {spicy}`.
=== starter
// Build MenuItem and Menu here

function App() {
  // Use Menu and MenuItem
  return null;
}
=== solution
function MenuItem({ dish, price, spicy = 0 }) {
  return <li>{dish}: ${price} - spice {spicy}</li>;
}

function Menu({ title, children }) {
  return (
    <div className="menu">
      <h2>{title}</h2>
      <ul>{children}</ul>
    </div>
  );
}

function App() {
  return (
    <Menu title="Ramen Bar">
      <MenuItem dish="Miso Ramen" price={12} spicy={2} />
      <MenuItem dish="Tonkotsu" price={14} spicy={1} />
      <MenuItem dish="Veggie Shio" price={11} />
    </Menu>
  );
}
=== tests
expr | MenuItem shows dish, price and spice | typeof MenuItem === "function" && (await render(MenuItem, { dish: "Udon", price: 9, spicy: 3 }), text("li") === "Udon: $9 - spice 3")
expr | Spice defaults to 0 | typeof MenuItem === "function" && (await render(MenuItem, { dish: "Soba", price: 8 }), text("li") === "Soba: $8 - spice 0")
expr | Menu wraps children in a list | typeof Menu === "function" && (await render(Menu, { title: "Desserts", children: React.createElement("li", null, "Mochi") }), text("div.menu > h2") === "Desserts" && text("div.menu > ul > li") === "Mochi")
expr | App shows the full menu | text("div.menu > h2") === "Ramen Bar" && $$("div.menu li").length === 3 && text("li:nth-child(1)") === "Miso Ramen: $12 - spice 2" && text("li:nth-child(2)") === "Tonkotsu: $14 - spice 1" && text("li:nth-child(3)") === "Veggie Shio: $11 - spice 0"
code | Passes prices as numbers | /price=\{\s*12\s*\}/
