---
title: Step 3: Complete Quests
kind: theory_practice
xp: 15
---
=== theory
Heroes love checking things off. Each quest gets a button that flips its `done` flag.

To change **one** quest, `map` over the array and return a **new** object for the matching quest, keeping every other quest as it is:

```jsx
setQuests(quests.map((q) =>
  q.id === id ? { ...q, done: !q.done } : q
));
```

`{ ...q, done: !q.done }` copies all of the quest's fields, then overrides `done`. The old objects are never changed, so React notices the new array and redraws. In the Preview, finished quests will get the `done` class.
=== task
1. Write a function `toggleQuest(id)` in `App` that flips the `done` value of the quest with that `id`, using `map` and the object spread as shown.
2. Change each `<li>` so it contains:
   - a `<span>` with the quest's title,
   - a `<button>` with `className="toggle"` whose text is `Undo` when the quest is done and `Done` when it isn't. Clicking it calls `toggleQuest(quest.id)`.
3. Give the `<li>` `className="done"` when the quest is done, and `className=""` otherwise.
=== hint
On the button: `onClick={() => toggleQuest(quest.id)}`. On the li: `className={quest.done ? "done" : ""}`.
=== starter
import { useState } from "react";

const startingQuests = [
  { id: 1, title: "Slay the cave troll", done: false },
  { id: 2, title: "Find the silver key", done: true },
  { id: 3, title: "Brew a healing potion", done: false },
];

function App() {
  const [quests, setQuests] = useState(startingQuests);
  const [title, setTitle] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (title.trim() === "") return;
    setQuests([
      ...quests,
      {
        id: Math.max(0, ...quests.map((item) => item.id)) + 1,
        title: title,
        done: false,
      },
    ]);
    setTitle("");
  }

  // Step 3: write toggleQuest(id)

  return (
    <div>
      <h1>Quest Log</h1>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="New quest"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button>Add</button>
      </form>
      <ul>
        {quests.map((quest) => (
          <li key={quest.id}>{quest.title}</li>
        ))}
      </ul>
    </div>
  );
}
=== solution
import { useState } from "react";

const startingQuests = [
  { id: 1, title: "Slay the cave troll", done: false },
  { id: 2, title: "Find the silver key", done: true },
  { id: 3, title: "Brew a healing potion", done: false },
];

function App() {
  const [quests, setQuests] = useState(startingQuests);
  const [title, setTitle] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (title.trim() === "") return;
    setQuests([
      ...quests,
      {
        id: Math.max(0, ...quests.map((item) => item.id)) + 1,
        title: title,
        done: false,
      },
    ]);
    setTitle("");
  }

  function toggleQuest(id) {
    setQuests(quests.map((q) => (q.id === id ? { ...q, done: !q.done } : q)));
  }

  return (
    <div>
      <h1>Quest Log</h1>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="New quest"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button>Add</button>
      </form>
      <ul>
        {quests.map((quest) => (
          <li key={quest.id} className={quest.done ? "done" : ""}>
            <span>{quest.title}</span>
            <button className="toggle" onClick={() => toggleQuest(quest.id)}>
              {quest.done ? "Undo" : "Done"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Each quest shows its title in a span | text("li:nth-child(1) span") === "Slay the cave troll" && $$("li span").length === 3
expr | Buttons show Done or Undo | text("li:nth-child(1) .toggle") === "Done" && text("li:nth-child(2) .toggle") === "Undo"
expr | Clicking Done completes the quest | (await click("li:nth-child(1) .toggle"), $("li:nth-child(1)").className === "done" && text("li:nth-child(1) .toggle") === "Undo")
expr | Clicking Undo reopens a quest, others stay the same | (await click("li:nth-child(2) .toggle"), $("li:nth-child(2)").className === "" && $("li:nth-child(1)").className === "" && text("li:nth-child(2) .toggle") === "Done")
expr | Toggling twice goes back | (await click("li:nth-child(3) .toggle"), await click("li:nth-child(3) .toggle"), $("li:nth-child(3)").className === "")
