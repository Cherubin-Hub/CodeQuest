---
title: Returning Nothing with null
kind: theory_practice
---
=== theory
Sometimes a whole component should disappear. A component may **return `null`**, and React draws nothing for it.

A handy pattern is the **early return**: check the special case first with a normal `if`, and leave the main JSX at the bottom.

```jsx
function StormWarning({ windSpeed }) {
  if (windSpeed < 50) {
    return null;
  }
  return <div>Storm alert: winds at {windSpeed} km/h!</div>;
}
```

Because this `if` sits *before* the `return`, not inside the JSX, it's perfectly allowed. The parent doesn't need to know anything: it can always write `<StormWarning windSpeed={speed} />` and the component decides whether to show up.

In the Preview, a component that returns `null` leaves no trace at all, not even an empty tag.
=== task
Finish the `SaleBanner` component. It receives a `discount` prop (a number).

- If `discount` is `0`, return `null`
- Otherwise, return a `<div className="banner">` with the text `Today only: N% off!` (N is the discount)

`App` shows an `<h1>Sneaker Store</h1>` and two banners: one with `discount={20}` and one with `discount={0}`, so only one banner should appear.
=== hint
Add `if (discount === 0) { return null; }` at the top of `SaleBanner`.
=== starter
function SaleBanner({ discount }) {
  // Return null when there's no discount
  return <div className="banner">Today only: {discount}% off!</div>;
}

function App() {
  return (
    <div>
      <h1>Sneaker Store</h1>
      <SaleBanner discount={20} />
      <SaleBanner discount={0} />
    </div>
  );
}
=== solution
function SaleBanner({ discount }) {
  if (discount === 0) {
    return null;
  }
  return <div className="banner">Today only: {discount}% off!</div>;
}

function App() {
  return (
    <div>
      <h1>Sneaker Store</h1>
      <SaleBanner discount={20} />
      <SaleBanner discount={0} />
    </div>
  );
}
=== tests
expr | A 35% discount shows the banner | (await render(SaleBanner, { discount: 35 }), text(".banner") === "Today only: 35% off!")
expr | A 0 discount renders nothing | (await render(SaleBanner, { discount: 0 }), root.innerHTML === "")
expr | App shows exactly one banner | $$(".banner").length === 1 && text(".banner") === "Today only: 20% off!"
code | Returns null | /return null/
