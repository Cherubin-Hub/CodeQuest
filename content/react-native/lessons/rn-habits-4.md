---
title: Step 4: Delete a Habit
kind: theory_practice
xp: 15
---
=== theory
Removing an item is a job for `filter`: keep every habit **except** the one with the given id.

```jsx
setHabits(habits.filter((h) => h.id !== id));
```

Like `map`, `filter` returns a brand-new array, so React re-renders and the `FlatList` drops the row. Put the delete button **next to** the toggle `Pressable`, not inside it, so a tap on 🗑️ doesn't also tick the habit.
=== task
1. Write `deleteHabit(id)` that removes the habit with that id using `filter`.
2. In each row, after the toggle `Pressable`, add a second `Pressable` with `testID="delete"` that calls `deleteHabit(item.id)`. Inside it, a `Text` with `style={styles.delete}` shows `🗑️`.
=== hint
`<Pressable testID="delete" onPress={() => deleteHabit(item.id)}><Text style={styles.delete}>🗑️</Text></Pressable>`
=== starter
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

  // Step 4: write deleteHabit here, then add a delete button to each row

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

  function deleteHabit(id) {
    setHabits(habits.filter((h) => h.id !== id));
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
            <Pressable testID="delete" onPress={() => deleteHabit(item.id)}>
              <Text style={styles.delete}>🗑️</Text>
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
expr | Each row has a delete button | $$(tid("delete")).length === 3 && text($$(tid("delete"))[0]) === "🗑️"
expr | Deleting removes only that habit | (await press($$(tid("delete"))[1]), $$(tid("habit")).length === 2 && text($$(tid("habitName"))[0]) === "Drink water" && text($$(tid("habitName"))[1]) === "Read 20 pages")
expr | Deleting doesn't tick the habit | (await press($$(tid("delete"))[2]), text($$(tid("habitName"))[0]) === "Drink water" && text($$(tid("habitName"))[1]) === "Stretch for 10 min")
expr | All habits can be deleted, and new ones still added | (await press($$(tid("delete"))[0]), await press($$(tid("delete"))[0]), await press($$(tid("delete"))[0]), $$(tid("habit")).length === 0 && (await type(tid("newHabit"), "Sleep by 11"), await press(tid("addHabit")), text(tid("habitName")) === "Sleep by 11"))
code | Uses filter to delete | /habits\.filter\(/
