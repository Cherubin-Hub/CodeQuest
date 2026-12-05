---
title: Destructuring Props
kind: theory_practice
---
=== theory
Writing `props.` over and over gets tiring. Since `props` is just an object, you can **destructure** it right in the parameter list:

```jsx
function Planet({ name, moons }) {
  return (
    <div>
      <h3>{name}</h3>
      <p>Moons: {moons}</p>
    </div>
  );
}

function App() {
  return <Planet name="Saturn" moons="146" />;
}
```

`{ name, moons }` pulls those two properties out of the props object and turns them into plain variables. It's the same JavaScript destructuring you already know, `const { name, moons } = props;`, just written in the parameter.

Most React code you'll read uses this style, because the first line now tells you exactly which props the component expects.
=== task
Write a `PetTag` component that **destructures** two props, `name` and `emoji`, and returns a `<p>` with `className` `pet-tag` that shows the emoji, a space, then the name. For example `<PetTag name="Mochi" emoji="🐱" />` shows `🐱 Mochi`.

Then make `App` return a `<div>` with two tags: `Mochi` with `🐱`, and `Pickles` with `🐶`.
=== hint
Start with `function PetTag({ name, emoji })` and write `{emoji} {name}` inside the `<p>`.
=== starter
// Write PetTag here, destructuring name and emoji

function App() {
  return (
    <div>
      {/* Two pet tags */}
    </div>
  );
}
=== solution
function PetTag({ name, emoji }) {
  return <p className="pet-tag">{emoji} {name}</p>;
}

function App() {
  return (
    <div>
      <PetTag name="Mochi" emoji="🐱" />
      <PetTag name="Pickles" emoji="🐶" />
    </div>
  );
}
=== tests
code | Destructures the props | /function PetTag\s*\(\s*\{[^}]*\bname\b[^}]*\}\s*\)/
expr | PetTag shows emoji and name | typeof PetTag === "function" && (await render(PetTag, { name: "Noodle", emoji: "🐹" }), text("p.pet-tag") === "🐹 Noodle")
expr | PetTag works with other values | typeof PetTag === "function" && (await render(PetTag, { name: "Sunny", emoji: "🐦" }), text("p.pet-tag") === "🐦 Sunny")
expr | App shows Mochi and Pickles | $$("p.pet-tag").length === 2 && text("p.pet-tag:nth-of-type(1)") === "🐱 Mochi" && text("p.pet-tag:nth-of-type(2)") === "🐶 Pickles"
