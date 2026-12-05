---
title: Step 5: Progress and Filter
kind: theory_practice
xp: 15
---
=== theory
The finishing touch: a header that shows progress, and a `Switch` that hides finished habits. Neither needs new list state. Both are **computed** from `habits` on every render:

```jsx
const doneCount = habits.filter((h) => h.done).length;
const visible = hideDone ? habits.filter((h) => !h.done) : habits;
```

Give the `FlatList` `data={visible}` but keep counting from the full `habits` array, so the progress stays correct even when rows are hidden. Your Habit Tracker is complete! 🎉
=== task
1. Add a `hideDone` state starting as `false`.
2. Between the title and the input row, add a `View` with `style={styles.header}` containing:
   - a `Text` `testID="progress"` (`style={styles.progress}`) reading e.g. `1 of 3 done` (done habits of all habits);
   - a `View` with `style={styles.filterRow}` holding a `Text` `Hide done` and a `Switch` with `testID="hideDone"` controlled by `hideDone`.
3. When `hideDone` is on, the `FlatList` shows only habits that are not done.
=== hint
Compute `doneCount` and `visible` before `return`, then `<Text testID="progress">{doneCount} of {habits.length} done</Text>` and `data={visible}`.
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

  function deleteHabit(id) {
    setHabits(habits.filter((h) => h.id !== id));
  }

  // Step 5: add hideDone state, then compute doneCount and the visible habits

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      {/* Step 5: add the progress header with the Switch here */}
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
=== solution
import { useState } from "react";
import { View, Text, TextInput, Button, FlatList, Pressable, Switch, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  const [habits, setHabits] = useState(STARTER_HABITS);
  const [newName, setNewName] = useState("");
  const [nextId, setNextId] = useState(4);
  const [hideDone, setHideDone] = useState(false);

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

  const doneCount = habits.filter((h) => h.done).length;
  const visible = hideDone ? habits.filter((h) => !h.done) : habits;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      <View style={styles.header}>
        <Text testID="progress" style={styles.progress}>{doneCount} of {habits.length} done</Text>
        <View style={styles.filterRow}>
          <Text>Hide done</Text>
          <Switch testID="hideDone" value={hideDone} onValueChange={setHideDone} />
        </View>
      </View>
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
        data={visible}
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
expr | Progress starts at 0 of 3 done | text(tid("progress")) === "0 of 3 done"
expr | Ticking habits updates progress | (await press($$(tid("toggle"))[0]), await press($$(tid("toggle"))[2]), text(tid("progress")) === "2 of 3 done")
expr | Adding and deleting update the total | (await type(tid("newHabit"), "Call grandma"), await press(tid("addHabit")), await press($$(tid("toggle"))[3]), await press($$(tid("delete"))[0]), text(tid("progress")) === "1 of 3 done")
expr | Hide done hides finished habits but keeps the count | (await press($$(tid("toggle"))[1]), await click(tid("hideDone") + " input"), $$(tid("habit")).length === 2 && text($$(tid("habitName"))[1]) === "Read 20 pages" && text(tid("progress")) === "1 of 3 done")
expr | Turning the Switch off shows them again | (await press($$(tid("toggle"))[1]), await click(tid("hideDone") + " input"), await click(tid("hideDone") + " input"), $$(tid("habit")).length === 3 && text($$(tid("habitName"))[1]) === "✓ Stretch for 10 min")
