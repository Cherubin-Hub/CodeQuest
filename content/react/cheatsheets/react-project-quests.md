## List in state
```jsx
const [quests, setQuests] = useState(startingQuests);

<ul>
  {quests.map((quest) => (
    <li key={quest.id}>{quest.title}</li>
  ))}
</ul>
```

## Add from a form
```jsx
function handleSubmit(e) {
  e.preventDefault();
  if (title.trim() === "") return;      // ignore empty input
  setQuests([...quests, { id: Date.now(), title: title, done: false }]);
  setTitle("");                         // clear the input
}
```

## Toggle one item
```jsx
setQuests(quests.map((q) =>
  q.id === id ? { ...q, done: !q.done } : q
));
```

## Remove one item
```jsx
setQuests(quests.filter((q) => q.id !== id));
```

## Counts and filters
```jsx
const [filter, setFilter] = useState("all");
const doneCount = quests.filter((q) => q.done).length;
const visibleQuests = quests.filter((q) => {
  if (filter === "active") return !q.done;
  if (filter === "done") return q.done;
  return true;
});
```

| Goal | Tool |
| --- | --- |
| Add | `[...list, item]` |
| Change one | `map` + `{ ...item, field }` |
| Remove | `filter` |
| Count / show some | `filter(...).length`, a derived array |
