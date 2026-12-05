## map inside a ScrollView
```jsx
<ScrollView>
  {books.map((book) => (
    <View key={book.id} style={styles.row}>
      <Text>📚 {book.title}</Text>
    </View>
  ))}
</ScrollView>
```
Fine for short lists. Use a stable `id` as the `key`.

## FlatList
```jsx
<FlatList
  data={books}
  keyExtractor={(book) => book.id}
  renderItem={({ item }) => <Text>{item.title}</Text>}
/>
```
| Prop | Meaning |
|---|---|
| `data` | the array |
| `renderItem` | draws one row; the data is in `item` (also `index`) |
| `keyExtractor` | returns a unique string key per item |

FlatList only draws rows near the screen and scrolls by itself. Don't nest it in a `ScrollView`.

## Extra slots
```jsx
<FlatList
  data={books}
  keyExtractor={(b) => b.id}
  renderItem={({ item }) => <Text>{item.title}</Text>}
  ListHeaderComponent={<Text>My shelf</Text>}
  ItemSeparatorComponent={() => <View style={styles.line} />}
  ListEmptyComponent={<Text>No books yet</Text>}
  ListFooterComponent={<Text>The end</Text>}
/>
```
| Slot | Shown |
|---|---|
| `ListHeaderComponent` | once, above the rows |
| `ItemSeparatorComponent` | between rows only |
| `ListEmptyComponent` | when `data` is empty |
| `ListFooterComponent` | once, below the rows |

## Select a row
```jsx
const [selectedId, setSelectedId] = useState(null);

renderItem={({ item }) => (
  <Pressable
    onPress={() => setSelectedId(item.id)}
    style={[styles.row, item.id === selectedId && styles.selected]}
  >
    <Text>{item.title}</Text>
  </Pressable>
)}

const chosen = books.find((b) => b.id === selectedId);
```

## Filter with a search box
```jsx
const shown = books.filter((b) =>
  b.title.toLowerCase().includes(search.toLowerCase())
);

<FlatList data={shown} ... />
```
