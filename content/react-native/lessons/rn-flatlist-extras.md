---
title: FlatList Extras
kind: theory_practice
---
=== theory
`FlatList` has slots for the bits around your rows, so you don't have to build them yourself:

```jsx
<FlatList
  data={tasks}
  keyExtractor={(t) => t.id}
  renderItem={({ item }) => <Text>{item.title}</Text>}
  ListHeaderComponent={<Text style={styles.heading}>Today</Text>}
  ItemSeparatorComponent={() => <View style={styles.line} />}
  ListEmptyComponent={<Text>Nothing planned 🎉</Text>}
/>
```

| Prop | Shown |
|---|---|
| `ListHeaderComponent` | once, above the first row (scrolls with the list) |
| `ItemSeparatorComponent` | **between** rows, not before the first or after the last |
| `ListEmptyComponent` | only when `data` is an empty array |
| `ListFooterComponent` | once, below the last row |

You can pass an element (`<Text>...</Text>`) or a component (`() => <View />`). With 3 rows you get 2 separators, so a separator is ideal for thin divider lines.
=== task
Finish `TrailList`, which gets a `trails` prop (array of `{ id, name, km }`):

1. `ListHeaderComponent`: a `Text` with `testID="listHeader"` reading `Hiking trails`.
2. `ItemSeparatorComponent`: a `View` with `testID="divider"` using `styles.divider`.
3. `ListEmptyComponent`: a `Text` with `testID="empty"` reading `No trails nearby yet 🥾`.
4. The rows (`testID="trail"`) are already done.
=== hint
`ItemSeparatorComponent={() => <View testID="divider" style={styles.divider} />}` and `ListEmptyComponent={<Text testID="empty">...</Text>}`.
=== starter
import { View, Text, FlatList, StyleSheet } from "react-native";

const NEARBY = [
  { id: "t1", name: "Pine Ridge Loop", km: 5.2 },
  { id: "t2", name: "Falls Overlook", km: 3.1 },
  { id: "t3", name: "Cedar Creek Path", km: 8.4 },
];

function TrailList({ trails }) {
  return (
    <FlatList
      data={trails}
      keyExtractor={(trail) => trail.id}
      renderItem={({ item }) => (
        <Text testID="trail" style={styles.row}>⛰️ {item.name} · {item.km} km</Text>
      )}
      // Add the header, separator and empty components here
    />
  );
}

export default function App() {
  return (
    <View style={styles.screen}>
      <TrailList trails={NEARBY} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  header: { fontSize: 22, fontWeight: "700", marginBottom: 8 },
  row: { paddingVertical: 12, fontSize: 16 },
  divider: { height: 1, backgroundColor: "#d1d5db" },
  empty: { color: "#6b7280", textAlign: "center", marginTop: 24 },
});
=== solution
import { View, Text, FlatList, StyleSheet } from "react-native";

const NEARBY = [
  { id: "t1", name: "Pine Ridge Loop", km: 5.2 },
  { id: "t2", name: "Falls Overlook", km: 3.1 },
  { id: "t3", name: "Cedar Creek Path", km: 8.4 },
];

function TrailList({ trails }) {
  return (
    <FlatList
      data={trails}
      keyExtractor={(trail) => trail.id}
      renderItem={({ item }) => (
        <Text testID="trail" style={styles.row}>⛰️ {item.name} · {item.km} km</Text>
      )}
      ListHeaderComponent={<Text testID="listHeader" style={styles.header}>Hiking trails</Text>}
      ItemSeparatorComponent={() => <View testID="divider" style={styles.divider} />}
      ListEmptyComponent={<Text testID="empty" style={styles.empty}>No trails nearby yet 🥾</Text>}
    />
  );
}

export default function App() {
  return (
    <View style={styles.screen}>
      <TrailList trails={NEARBY} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  header: { fontSize: 22, fontWeight: "700", marginBottom: 8 },
  row: { paddingVertical: 12, fontSize: 16 },
  divider: { height: 1, backgroundColor: "#d1d5db" },
  empty: { color: "#6b7280", textAlign: "center", marginTop: 24 },
});
=== tests
expr | The header is shown | text(tid("listHeader")) === "Hiking trails"
expr | Three trails have two dividers | $$(tid("trail")).length === 3 && $$(tid("divider")).length === 2 && $(tid("empty")) === null
expr | An empty list shows the empty message | (await render(TrailList, { trails: [] }), text(tid("empty")) === "No trails nearby yet 🥾" && $$(tid("trail")).length === 0)
code | Uses ItemSeparatorComponent | /ItemSeparatorComponent=/
