## List of cards
```jsx
<FlatList
  data={matches}
  keyExtractor={(item) => item.id}
  ListEmptyComponent={<Text>No recipes found</Text>}
  renderItem={({ item }) => (
    <Pressable style={styles.card} onPress={() => setSelectedId(item.id)}>
      <Text>{item.emoji} {item.name}</Text>
    </Pressable>
  )}
/>
```

## Detail screen by id
```jsx
const selected = recipes.find((r) => r.id === selectedId);
if (selected) {
  return <View>{/* details + back button */}</View>;
}
```

## Toggle an id in an array
```jsx
function toggleFavorite(id) {
  if (favorites.includes(id)) {
    setFavorites(favorites.filter((f) => f !== id));
  } else {
    setFavorites([...favorites, id]);
  }
}
```

## Case-insensitive search
```jsx
const matches = recipes.filter((r) =>
  r.name.toLowerCase().includes(query.toLowerCase())
);
```
Derive the filtered list on each render; don't store it in state.

## One value per item with an object
```jsx
const [notes, setNotes] = useState({});

setNotes({ ...notes, [selectedId]: draft });
notes[selected.id];
```
| Pattern | State shape |
|---|---|
| Which screen / item | `selectedId` (or `null`) |
| Favorites | array of ids |
| Notes | object keyed by id |
| Modal open | boolean |
