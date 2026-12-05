---
title: Step 1: Show the Quests
kind: theory_practice
xp: 15
---
=== theory
Time to build a real little app: a **Quest Log** where an adventurer tracks what to do next. Over five steps you'll add quests, check them off, remove them and filter them.

Because the list will change while the app runs, it lives in **state** from the very start. Each quest is an object with an `id`, a `title` and a `done` flag:

```jsx
const [quests, setQuests] = useState(startingQuests);
```

Then you render it the way you learned in the lists chapter: `map` each quest to an `<li>` and give it `key={quest.id}`. We won't call `setQuests` yet, but it's ready for the next steps.
=== task
In `App`:

1. Store `startingQuests` in state with `useState`, in a variable called `quests`.
2. Inside the `<ul>`, use `quests.map` to render one `<li>` per quest, showing the quest's `title`.
3. Give every `<li>` a `key` set to the quest's `id`.

Keep the `<h1>` that says `Quest Log`.
=== hint
`{quests.map((quest) => <li key={quest.id}>{quest.title}</li>)}` goes between `<ul>` and `</ul>`.
=== starter
import { useState } from "react";

const startingQuests = [
  { id: 1, title: "Slay the cave troll", done: false },
  { id: 2, title: "Find the silver key", done: true },
  { id: 3, title: "Brew a healing potion", done: false },
];

function App() {
  // Step 1: put startingQuests in state

  return (
    <div>
      <h1>Quest Log</h1>
      <ul>
        {/* render one <li> per quest */}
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

  return (
    <div>
      <h1>Quest Log</h1>
      <ul>
        {quests.map((quest) => (
          <li key={quest.id}>{quest.title}</li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Heading says Quest Log | text("h1") === "Quest Log"
expr | Shows all three quests | $$("li").length === 3 && text("li:nth-child(1)") === "Slay the cave troll" && text("li:nth-child(3)") === "Brew a healing potion"
code | Quests are kept in state | /useState\(\s*startingQuests\s*\)/
code | Uses map and keys | /\.map\(/
code | Each li has a key | /key=\{/
