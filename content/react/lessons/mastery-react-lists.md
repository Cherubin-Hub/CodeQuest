---
title: Mastery Challenge
kind: mastery
---
=== theory
Mission control needs a crew screen for the space station! This one brings together everything from the chapter: filtering an array, mapping objects to elements, keys, and a friendly message when the list is empty. Take it one step at a time.
=== task
Write a `Roster` component that receives `crew`: an array of objects like `{ id: 1, name: "Juno", role: "Pilot", onDuty: true }`.

It returns a `<div>` containing:

1. An `<h2>` with the text `On duty: N`, where N is the number of crew members whose `onDuty` is `true`.
2. If at least one member is on duty: a `<ul>` with one `<li>` per **on-duty** member, showing `Name - Role` (for example `Juno - Pilot`). Use the `id` as the key.
3. If nobody is on duty: a `<p>` with the text `Everyone is off duty.` instead of the list (the `<h2>` still shows `On duty: 0`).

`App` already renders `<Roster crew={crew} />`.
=== hint
Filter first (`const onDuty = crew.filter(...)`), use `onDuty.length` in the heading, then pick the list or the message with a ternary.
=== starter
const crew = [
  { id: 1, name: "Juno", role: "Pilot", onDuty: true },
  { id: 2, name: "Orion", role: "Engineer", onDuty: false },
  { id: 3, name: "Vega", role: "Medic", onDuty: true },
  { id: 4, name: "Atlas", role: "Botanist", onDuty: true },
];

function Roster({ crew }) {
  // Your code here
  return <div></div>;
}

function App() {
  return <Roster crew={crew} />;
}
=== solution
const crew = [
  { id: 1, name: "Juno", role: "Pilot", onDuty: true },
  { id: 2, name: "Orion", role: "Engineer", onDuty: false },
  { id: 3, name: "Vega", role: "Medic", onDuty: true },
  { id: 4, name: "Atlas", role: "Botanist", onDuty: true },
];

function Roster({ crew }) {
  const onDuty = crew.filter((member) => member.onDuty);

  return (
    <div>
      <h2>On duty: {onDuty.length}</h2>
      {onDuty.length > 0 ? (
        <ul>
          {onDuty.map((member) => (
            <li key={member.id}>
              {member.name} - {member.role}
            </li>
          ))}
        </ul>
      ) : (
        <p>Everyone is off duty.</p>
      )}
    </div>
  );
}

function App() {
  return <Roster crew={crew} />;
}
=== tests
expr | App counts 3 on duty | text("h2") === "On duty: 3"
expr | App lists only on-duty crew | $$("li").length === 3 && text("li:nth-child(1)") === "Juno - Pilot" && text("li:nth-child(2)") === "Vega - Medic"
expr | Works with another crew | (await render(Roster, { crew: [{ id: 9, name: "Lyra", role: "Captain", onDuty: true }, { id: 8, name: "Rigel", role: "Cook", onDuty: false }] }), text("h2") === "On duty: 1" && $$("li").length === 1 && text("li") === "Lyra - Captain")
expr | Shows the message when nobody is on duty | (await render(Roster, { crew: [{ id: 5, name: "Pip", role: "Cadet", onDuty: false }] }), text("h2") === "On duty: 0" && text("p") === "Everyone is off duty." && $("ul") === null)
code | Uses keys | /key=\{/
