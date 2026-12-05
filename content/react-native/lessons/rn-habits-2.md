---
title: Step 2: Add a Habit
kind: theory_practice
xp: 15
---
=== theory
New habits need a name and a unique id. A simple way to get ids is a counter in state: `"h" + nextId`, then bump it.

```jsx
setHabits([...habits, { id: "h" + nextId, name, done: false }]);
setNextId(nextId + 1);
```

Never `push` into the state array: create a **new** array with the spread `[...habits, newOne]` so React notices the change. Then clear the input, just like the chat composer from the Text Input chapter.
=== task
1. Add states `newName` (starts `""`) and `nextId` (starts `4`).
2. Above the list, add a `View` with `style={styles.addRow}` containing a `TextInput` (`testID="newHabit"`, `style={styles.input}`, placeholder `New habit`, controlled by `newName`) and a `Button` (`testID="addHabit"`, title `Add`).
3. Write `addHabit`: trim the name; if it's empty do nothing. Otherwise append `{ id: "h" + nextId, name, done: false }`, add 1 to `nextId` and clear the input. Call it from the Button's `onPress` and the input's `onSubmitEditing`.
=== hint
Start `addHabit` with `const name = newName.trim(); if (name === "") return;`
=== starter
import { useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  const [habits, setHabits] = useState(STARTER_HABITS);
  // Step 2: add newName and nextId state, and the addHabit function

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      {/* Step 2: add the input row here */}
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
=== tests
expr | The input has the New habit placeholder | $(tid("newHabit")).getAttribute("placeholder") === "New habit" && text(tid("addHabit")) === "Add"
expr | Adding a habit appends it and clears the input | (await type(tid("newHabit"), "Meditate"), await press(tid("addHabit")), $$(tid("habit")).length === 4 && text($$(tid("habitName"))[3]) === "Meditate" && $(tid("newHabit")).value === "")
expr | Two habits can be added in a row | (await type(tid("newHabit"), "Walk the dog"), await press(tid("addHabit")), await type(tid("newHabit"), " Floss "), await press(tid("addHabit")), $$(tid("habit")).length === 5 && $$(tid("habitName"))[4].textContent === "Floss")
expr | A blank name is ignored | (await type(tid("newHabit"), "   "), await press(tid("addHabit")), $$(tid("habit")).length === 3)
code | Uses onSubmitEditing | /onSubmitEditing=\{/
