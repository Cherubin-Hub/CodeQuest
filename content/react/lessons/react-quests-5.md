---
title: Step 5: Progress and Filters
kind: theory_practice
xp: 15
---
=== theory
Final touch: a progress line and buttons to show **All**, **Active** or **Done** quests.

The progress numbers don't need their own state. You can work them out from `quests` every render:

```jsx
const doneCount = quests.filter((q) => q.done).length;
```

The filter choice *is* new information, so it gets a small state: `"all"`, `"active"` or `"done"`. Then build a `visibleQuests` array from `quests` and the filter, and `map` over that instead. The real list stays complete; you just choose what to show. Try the buttons in the Preview!
=== task
1. Under the form, add a `<p className="summary">` with the text `X of Y done`, where X is the number of done quests and Y the total number of quests (for the starting data: `1 of 3 done`).
2. Add a `filter` state that starts as `"all"`, and three buttons (outside the form) with these ids and texts:
   - `id="show-all"`, text `All`
   - `id="show-active"`, text `Active` (only quests that are not done)
   - `id="show-done"`, text `Done` (only done quests)
3. Render the `<li>` items from a `visibleQuests` array that respects the filter. The summary always counts **all** quests.
=== hint
`const visibleQuests = quests.filter((q) => filter === "all" || (filter === "done" ? q.done : !q.done));`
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

  function removeQuest(id) {
    setQuests(quests.filter((q) => q.id !== id));
  }

  // Step 5: add a filter state, a done count and visibleQuests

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
  const [filter, setFilter] = useState("all");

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

  const doneCount = quests.filter((q) => q.done).length;
  const visibleQuests = quests.filter((q) => {
    if (filter === "active") return !q.done;
    if (filter === "done") return q.done;
    return true;
  });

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
      <p className="summary">
        {doneCount} of {quests.length} done
      </p>
      <div>
        <button id="show-all" onClick={() => setFilter("all")}>
          All
        </button>
        <button id="show-active" onClick={() => setFilter("active")}>
          Active
        </button>
        <button id="show-done" onClick={() => setFilter("done")}>
          Done
        </button>
      </div>
      {quests.length === 0 ? (
        <p>No quests yet. Time to rest!</p>
      ) : (
        <ul>
          {visibleQuests.map((quest) => (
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
expr | Summary starts at 1 of 3 done | text(".summary") === "1 of 3 done"
expr | Summary updates when quests change | (await click("li:nth-child(1) .toggle"), await click("li:nth-child(3) .remove"), text(".summary") === "2 of 2 done")
expr | Active shows only unfinished quests | (await click("#show-active"), $$("li").length === 2 && text("li:nth-child(2) span") === "Brew a healing potion")
expr | Done shows only finished quests, All shows everything again | (await click("#show-done"), $$("li").length === 1 && text("li span") === "Find the silver key") && (await click("#show-all"), $$("li").length === 3)
expr | Filter buttons have the right labels | text("#show-all") === "All" && text("#show-active") === "Active" && text("#show-done") === "Done"
