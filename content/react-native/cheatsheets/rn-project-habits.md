## List data in state
```jsx
const [habits, setHabits] = useState([
  { id: "h1", name: "Drink water", done: false },
]);
```
Data that changes while the app runs lives in state.

## Add (spread)
```jsx
const [nextId, setNextId] = useState(2);

setHabits([...habits, { id: "h" + nextId, name, done: false }]);
setNextId(nextId + 1);
```
Never `push` into state; make a new array.

## Update one item (map)
```jsx
setHabits(habits.map((h) =>
  h.id === id ? { ...h, done: !h.done } : h
));
```

## Delete one item (filter)
```jsx
setHabits(habits.filter((h) => h.id !== id));
```

| Change | Array method |
|---|---|
| add | `[...list, item]` |
| update | `list.map(...)` |
| delete | `list.filter(...)` |

## Done style and checkmark
```jsx
<View style={[styles.row, item.done && styles.rowDone]}>
  <Text>{item.done ? "✓ " : ""}{item.name}</Text>
</View>
```

## Buttons side by side, not nested
```jsx
<View style={styles.row}>
  <Pressable style={{ flex: 1 }} onPress={() => toggle(item.id)}>
    <Text>{item.name}</Text>
  </Pressable>
  <Pressable onPress={() => remove(item.id)}>
    <Text>🗑️</Text>
  </Pressable>
</View>
```

## Computed values
```jsx
const doneCount = habits.filter((h) => h.done).length;
const visible = hideDone ? habits.filter((h) => !h.done) : habits;

<Text>{doneCount} of {habits.length} done</Text>
<Switch value={hideDone} onValueChange={setHideDone} />
<FlatList data={visible} ... />
```
Derive counts and filtered lists on each render instead of storing them in extra state.
