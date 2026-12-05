---
title: Recap: Conditional Rendering
kind: mastery
---
=== theory
You now have three tools for changing what a component shows:

- **Ternary** `cond ? a : b` picks one of two things.
- **`&&`** shows something or nothing. Keep the left side a true/false comparison so a `0` never sneaks in.
- **Early `return null`** hides the whole component.

Ternaries work in attributes too, like `className={done ? "done" : ""}`. Let's use them all in one card.
=== task
Write a `QuestCard` component that receives `title` (string), `done` (boolean) and `reward` (number).

1. If `title` is an empty string `""`, return `null`.
2. Otherwise return a `<div>` whose `className` is `card done` when `done` is true, or just `card` when it's false. Inside it:
   - an `<h3>` with the `title`
   - a `<p>` with `Completed` when `done` is true, or `In progress` when it's false
   - a `<span>` with `+N gold` (N is `reward`), shown **only** when `reward` is greater than `0`

`App` already shows three quest cards (the one with an empty title should not appear).
=== hint
Start with `if (title === "") return null;`, then use a ternary for the `className` and the `<p>`, and `reward > 0 && ...` for the `<span>`.
=== starter
function QuestCard({ title, done, reward }) {
  // 1. Return null for an empty title
  // 2. Pick the className, the status text and the reward badge
  return (
    <div className="card">
      <h3>{title}</h3>
    </div>
  );
}

function App() {
  return (
    <div>
      <QuestCard title="Slay the slime" done={true} reward={50} />
      <QuestCard title="Find the old map" done={false} reward={0} />
      <QuestCard title="" done={false} reward={10} />
    </div>
  );
}
=== solution
function QuestCard({ title, done, reward }) {
  if (title === "") {
    return null;
  }
  return (
    <div className={done ? "card done" : "card"}>
      <h3>{title}</h3>
      <p>{done ? "Completed" : "In progress"}</p>
      {reward > 0 && <span>+{reward} gold</span>}
    </div>
  );
}

function App() {
  return (
    <div>
      <QuestCard title="Slay the slime" done={true} reward={50} />
      <QuestCard title="Find the old map" done={false} reward={0} />
      <QuestCard title="" done={false} reward={10} />
    </div>
  );
}
=== tests
expr | A finished quest shows class, status and reward | (await render(QuestCard, { title: "Tame a dragon", done: true, reward: 75 }), $("div").className === "card done" && text("h3") === "Tame a dragon" && text("p") === "Completed" && text("span") === "+75 gold")
expr | An open quest with no reward has no badge and no 0 | (await render(QuestCard, { title: "Brew a potion", done: false, reward: 0 }), $("div").className === "card" && text("p") === "In progress" && $("span") === null && text() === "Brew a potionIn progress")
expr | An empty title renders nothing | (await render(QuestCard, { title: "", done: true, reward: 20 }), root.innerHTML === "")
expr | App shows two cards | $$(".card").length === 2 && $$(".done").length === 1
