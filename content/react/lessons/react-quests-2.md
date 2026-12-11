---
title: Step 2: Add New Quests
kind: theory_practice
xp: 15
---
=== theory
A quest log that can't grow isn't much use. Let's add a form so the adventurer can write new quests.

You already know controlled inputs and `onSubmit`. The new trick is updating an **array** in state. Don't `push` into the old array: build a **new** array that has all the old quests plus the new one, and hand it to the setter:

```jsx
setQuests([...quests, { id: Math.max(0, ...quests.map(item => item.id)) + 1, title: title, done: false }]);
```

The `...quests` spread copies every existing quest into the new array. `Math.max(0, ...quests.map(item => item.id)) + 1` chooses an id larger than every current quest id. A timestamp alone can collide when two items are added quickly. This local-list strategy keeps existing row identities distinct; persistent records should use ids assigned by the data layer. It works just like the playlist you built in the last chapter.
=== task
Finish the form in `App`:

1. Keep the input's text in a state variable called `title` (a controlled input).
2. When the form is submitted, call `e.preventDefault()`, then add a new quest `{ id: Math.max(0, ...quests.map(item => item.id)) + 1, title: title, done: false }` to the **end** of `quests` using the spread syntax.
3. After adding, clear the input (set `title` back to `""`).
4. If the input is empty (or only spaces), don't add anything.
=== hint
Check `if (title.trim() === "") return;` first, then `setQuests([...quests, newQuest])` and `setTitle("")`.
=== starter
import { useState } from "react";

const startingQuests = [
  { id: 1, title: "Slay the cave troll", done: false },
  { id: 2, title: "Find the silver key", done: true },
  { id: 3, title: "Brew a healing potion", done: false },
];

function App() {
  const [quests, setQuests] = useState(startingQuests);
  // Step 2: add a title state and a handleSubmit function

  return (
    <div>
      <h1>Quest Log</h1>
      <form>
        <input placeholder="New quest" />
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
=== tests
expr | Submitting adds the quest at the end | (await type("input", "Map the swamp"), await submit(), $$("li").length === 4 && text("li:nth-child(4)") === "Map the swamp")
expr | Two quests can be added | (await type("input", "Tame a dragon"), await submit(), await type("input", "Sell the loot"), await submit(), $$("li").length === 5 && text("li:nth-child(5)") === "Sell the loot")
expr | The input is cleared and the page doesn't reload | (await type("input", "Climb the tower"), (await submit()).defaultPrevented && $("input").value === "")
expr | Empty quests are ignored | (await type("input", "   "), await submit(), $$("li").length === 3)
code | Uses the spread syntax | /\.\.\.quests/
