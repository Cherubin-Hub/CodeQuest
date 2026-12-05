---
title: Passing Props
kind: theory_practice
---
=== theory
Reusing a component is great, but so far every copy looks identical. **Props** fix that: they let a parent hand data to a child, just like attributes on an HTML tag.

```jsx
function Quest(props) {
  return <li>Quest: {props.goal}</li>;
}

function App() {
  return (
    <ul>
      <Quest goal="Find the lost sword" />
      <Quest goal="Rescue the cat" />
    </ul>
  );
}
```

React collects every attribute you write on `<Quest ... />` into one object and passes it as the first argument, usually called `props`. Here `props` is `{ goal: "Find the lost sword" }` for the first copy and `{ goal: "Rescue the cat" }` for the second.

Inside the component, read a prop with `props.goal` in curly braces. One component, two different quests in the Preview!
=== task
Finish the `Greeting` component so it uses a `name` prop: it should return an `<h2>` that reads `Welcome back, ` followed by the name and `!`, using `props.name`. For example `<Greeting name="Zara" />` shows `Welcome back, Zara!`.

Then make `App` return a `<div>` with two greetings: one with `name` `Zara` and one with `name` `Kenji`.
=== hint
`<h2>Welcome back, {props.name}!</h2>` and `<Greeting name="Zara" />`.
=== starter
function Greeting(props) {
  // Use props.name here
  return <h2>Welcome back, friend!</h2>;
}

function App() {
  return (
    <div>
      <Greeting />
    </div>
  );
}
=== solution
function Greeting(props) {
  return <h2>Welcome back, {props.name}!</h2>;
}

function App() {
  return (
    <div>
      <Greeting name="Zara" />
      <Greeting name="Kenji" />
    </div>
  );
}
=== tests
expr | Greeting uses the name prop | (await render(Greeting, { name: "Ada" }), text("h2") === "Welcome back, Ada!")
expr | Works with any name | (await render(Greeting, { name: "Milo" }), text("h2") === "Welcome back, Milo!")
code | Reads props.name | /props\.name/
expr | App greets Zara and Kenji | $$("h2").length === 2 && text("h2:nth-of-type(1)") === "Welcome back, Zara!" && text("h2:nth-of-type(2)") === "Welcome back, Kenji!"
