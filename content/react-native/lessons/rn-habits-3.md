---
title: Step 3: Tick Off a Habit
kind: theory_practice
xp: 15
---
=== theory
To change one habit, build a new array with `map`: copy the matching habit with its `done` flipped, keep the others as they are.

```jsx
setHabits(habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
```

`{ ...h, done: !h.done }` makes a fresh object instead of changing the old one, which React needs to see the update. Then a style array like `[styles.row, item.done && styles.rowDone]` turns finished rows green.
=== task
1. Write `toggleHabit(id)` that flips `done` for the habit with that id, using `map`.
2. In each row, wrap the name `Text` in a `Pressable` with `testID="toggle"` and `style={styles.toggle}` that calls `toggleHabit(item.id)`.
3. The row `View` (`testID="habit"`) uses `[styles.row, item.done && styles.rowDone]`.
4. The name `Text` shows `✓ ` before the name when done, e.g. `✓ Drink water`, and just the name otherwise.
=== hint
`<Text testID="habitName" style={styles.name}>{item.done ? "✓ " : ""}{item.name}</Text>`
=== starter
import { useState } from "react";
import { View, Text, TextInput, Button, FlatList, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  const [habits, setHabits] = useState(STARTER_HABITS);
  const [newName, setNewName] = useState("");
  const [nextId, setNextId] = useState(4);

  function addHabit() {
    const name = newName.trim();
    if (name === "") return;
    setHabits([...habits, { id: "h" + nextId, name, done: false }]);
    setNextId(nextId + 1);
    setNewName("");
  }

  // Step 3: write toggleHabit here, then make each row pressable

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      <View style={styles.addRow}>
        <TextInput
          testID="newHabit"
          style={styles.input}
          placeholder="New habit"
          value={newName}
          onChangeText={setNewName}
          onSubmitEditing={addHabit}
        />
        <Button testID="addHabit" title="Add" onPress={addHabit} />
      </View>
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View testID="habit" style={styles.row}>
            <Text testID="habitName" style={styles.name}>{item.name}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  progress: { fontSize: 16, fontWeight: "600", color: "#334155" },
  filterRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  addRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "white" },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "white", padding: 14, borderRadius: 12, marginBottom: 8 },
  rowDone: { backgroundColor: "#dcfce7" },
  toggle: { flex: 1 },
  name: { fontSize: 17 },
  delete: { fontSize: 18 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Button, FlatList, Pressable, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  const [habits, setHabits] = useState(STARTER_HABITS);
  const [newName, setNewName] = useState("");
  const [nextId, setNextId] = useState(4);

  function addHabit() {
    const name = newName.trim();
    if (name === "") return;
    setHabits([...habits, { id: "h" + nextId, name, done: false }]);
    setNextId(nextId + 1);
    setNewName("");
  }

  function toggleHabit(id) {
    setHabits(habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      <View style={styles.addRow}>
        <TextInput
          testID="newHabit"
          style={styles.input}
          placeholder="New habit"
          value={newName}
          onChangeText={setNewName}
          onSubmitEditing={addHabit}
        />
        <Button testID="addHabit" title="Add" onPress={addHabit} />
      </View>
      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View testID="habit" style={[styles.row, item.done && styles.rowDone]}>
            <Pressable testID="toggle" style={styles.toggle} onPress={() => toggleHabit(item.id)}>
              <Text testID="habitName" style={styles.name}>{item.done ? "✓ " : ""}{item.name}</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, backgroundColor: "#f8fafc" },
  title: { fontSize: 26, fontWeight: "700", marginBottom: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  progress: { fontSize: 16, fontWeight: "600", color: "#334155" },
  filterRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  addRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: "white" },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "white", padding: 14, borderRadius: 12, marginBottom: 8 },
  rowDone: { backgroundColor: "#dcfce7" },
  toggle: { flex: 1 },
  name: { fontSize: 17 },
  delete: { fontSize: 18 },
});
=== tests
expr | Pressing a habit ticks it off | (await press($$(tid("toggle"))[0]), text($$(tid("habitName"))[0]) === "✓ Drink water" && css($$(tid("habit"))[0]).backgroundColor === "rgb(220, 252, 231)")
expr | Other habits stay unticked | (await press($$(tid("toggle"))[1]), text($$(tid("habitName"))[0]) === "Drink water" && text($$(tid("habitName"))[1]) === "✓ Stretch for 10 min" && css($$(tid("habit"))[0]).backgroundColor === "rgb(255, 255, 255)")
expr | Pressing again unticks it | (await press($$(tid("toggle"))[2]), await press($$(tid("toggle"))[2]), text($$(tid("habitName"))[2]) === "Read 20 pages" && css($$(tid("habit"))[2]).backgroundColor === "rgb(255, 255, 255)")
expr | New habits can be ticked too | (await type(tid("newHabit"), "Journal"), await press(tid("addHabit")), await press($$(tid("toggle"))[3]), text($$(tid("habitName"))[3]) === "✓ Journal")
code | Uses map to update | /habits\.map\(/
