---
title: Selecting a Row
kind: theory_practice
---
=== theory
Lots of apps let you tap a row to pick it: a delivery slot, a payment card, a ringtone. The trick is to store **only the selected id** in state, then compare each row against it while rendering.

```jsx
const [selectedId, setSelectedId] = useState(null);

renderItem={({ item }) => {
  const isSelected = item.id === selectedId;
  return (
    <Pressable
      onPress={() => setSelectedId(item.id)}
      style={[styles.row, isSelected && styles.rowSelected]}
    >
      <Text>{item.label} {isSelected ? "✓" : ""}</Text>
    </Pressable>
  );
}}
```

- `null` means nothing is picked yet.
- The style array adds `styles.rowSelected` only for the matching row (`false` entries are ignored).
- Since only one id is stored, picking a new row automatically un-highlights the old one.

You can then use the id elsewhere, e.g. `items.find((i) => i.id === selectedId)`.
=== task
Let the user pick a ringtone:

1. Add `selectedId` state starting as `null`.
2. In `renderItem`, render a `Pressable` with `testID="tone"` for each ringtone. Pressing it selects that ringtone's id.
3. The selected row uses `[styles.row, styles.selected]` (background `#ede9fe`); other rows use only `styles.row`.
4. Inside, a `Text` shows the name, followed by ` ✓` only for the selected row (e.g. `Chime ✓`, otherwise just `Chime`).
5. `Text` `testID="current"` shows `Ringtone: ` plus the selected name, or `Ringtone: none` when nothing is selected.
=== hint
`const isSelected = item.id === selectedId;` and `const chosen = TONES.find((t) => t.id === selectedId);` then `chosen ? chosen.name : "none"`.
=== starter
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";

const TONES = [
  { id: "r1", name: "Chime" },
  { id: "r2", name: "Marimba" },
  { id: "r3", name: "Retro Beep" },
  { id: "r4", name: "Birdsong" },
];

export default function App() {
  // Add selectedId state here

  return (
    <View style={styles.screen}>
      <Text testID="current" style={styles.current}>Ringtone: none</Text>
      <FlatList
        data={TONES}
        keyExtractor={(tone) => tone.id}
        renderItem={({ item }) => (
          <Text style={styles.name}>{item.name}</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  current: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  row: { padding: 14, borderRadius: 10, marginBottom: 6, backgroundColor: "#f3f4f6" },
  selected: { backgroundColor: "#ede9fe" },
  name: { fontSize: 16 },
});
=== solution
import { useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";

const TONES = [
  { id: "r1", name: "Chime" },
  { id: "r2", name: "Marimba" },
  { id: "r3", name: "Retro Beep" },
  { id: "r4", name: "Birdsong" },
];

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const chosen = TONES.find((tone) => tone.id === selectedId);

  return (
    <View style={styles.screen}>
      <Text testID="current" style={styles.current}>Ringtone: {chosen ? chosen.name : "none"}</Text>
      <FlatList
        data={TONES}
        keyExtractor={(tone) => tone.id}
        renderItem={({ item }) => {
          const isSelected = item.id === selectedId;
          return (
            <Pressable
              testID="tone"
              style={[styles.row, isSelected && styles.selected]}
              onPress={() => setSelectedId(item.id)}
            >
              <Text style={styles.name}>{item.name}{isSelected ? " ✓" : ""}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  current: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  row: { padding: 14, borderRadius: 10, marginBottom: 6, backgroundColor: "#f3f4f6" },
  selected: { backgroundColor: "#ede9fe" },
  name: { fontSize: 16 },
});
=== tests
expr | Nothing is selected at first | text(tid("current")) === "Ringtone: none" && $$(tid("tone")).length === 4 && text($$(tid("tone"))[0]) === "Chime"
expr | Pressing a row selects it | (await press($$(tid("tone"))[1]), text(tid("current")) === "Ringtone: Marimba" && text($$(tid("tone"))[1]) === "Marimba ✓" && css($$(tid("tone"))[1]).backgroundColor === "rgb(237, 233, 254)")
expr | Only one row is selected at a time | (await press($$(tid("tone"))[1]), await press($$(tid("tone"))[3]), text(tid("current")) === "Ringtone: Birdsong" && text($$(tid("tone"))[1]) === "Marimba" && css($$(tid("tone"))[1]).backgroundColor === "rgb(243, 244, 246)" && css($$(tid("tone"))[3]).backgroundColor === "rgb(237, 233, 254)")
code | Uses a style array | /style=\{\[\s*styles\.row/
