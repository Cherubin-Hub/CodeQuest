---
title: Step 4: Remove Quests
kind: theory_practice
xp: 15
---
=== theory
Some quests turn out to be a bad idea (that troll was *huge*). Let's let the adventurer drop them.

Removing an item from an array in state is a job for `filter`. It returns a **new** array with only the items that pass the test, so keep every quest whose `id` is **not** the one being removed:

```jsx
setQuests(quests.filter((q) => q.id !== id));
```

The original array isn't touched, which is exactly what React wants. And once the list is empty, it's friendly to tell the player instead of showing a blank space.
=== task
1. Write a function `removeQuest(id)` in `App` that removes the quest with that `id` using `filter`.
2. Add a second button to each `<li>`, after the toggle button, with `className="remove"` and the text `Remove`. Clicking it calls `removeQuest(quest.id)`.
3. When there are no quests left, show a `<p>` with the text `No quests yet. Time to rest!` instead of the `<ul>`.
=== hint
For the empty message, use a ternary: `{quests.length === 0 ? <p>...</p> : <ul>...</ul>}`.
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

  function toggleQuest(id) {
    setQuests(quests.map((q) => (q.id === id ? { ...q, done: !q.done } : q)));
  }

  // Step 4: write removeQuest(id) and show a message when the list is empty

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

  function removeQuest(id) {
    setQuests(quests.filter((q) => q.id !== id));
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
      {quests.length === 0 ? (
        <p>No quests yet. Time to rest!</p>
      ) : (
        <ul>
          {quests.map((quest) => (
            <li key={quest.id} className={quest.done ? "done" : ""}>
              <span>{quest.title}</span>
              <button className="toggle" onClick={() => toggleQuest(quest.id)}>
                {quest.done ? "Undo" : "Done"}
              </button>
              <button className="remove" onClick={() => removeQuest(quest.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
=== tests
expr | Every quest has a Remove button | $$("li .remove").length === 3 && text("li .remove") === "Remove"
expr | Remove deletes the right quest | (await click("li:nth-child(2) .remove"), $$("li").length === 2 && text("li:nth-child(1) span") === "Slay the cave troll" && text("li:nth-child(2) span") === "Brew a healing potion")
expr | Removing everything shows the rest message | (await click("li .remove"), await click("li .remove"), await click("li .remove"), $("ul") === null && text("p") === "No quests yet. Time to rest!")
expr | No message while quests remain | $("p") === null
code | Uses filter | /\.filter\(/
