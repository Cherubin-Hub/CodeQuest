---
title: Step 1: Habit List
kind: theory_practice
xp: 15
---
=== theory
Let's build a **Habit Tracker** 🌟 over five steps: a list of daily habits you can add, tick off, delete and filter.

Habits will change while the app runs, so they belong in **state** right from the start. Pass the starting array straight to `useState`:

```jsx
const [habits, setHabits] = useState(STARTER_HABITS);
```

Each habit is `{ id, name, done }`. Then show them with a `FlatList`. All the styles you'll need for the whole project are already in the `StyleSheet` at the bottom.
=== task
1. Add a `habits` state that starts as `STARTER_HABITS`.
2. Below the title, render a `FlatList` with `data={habits}` and a `keyExtractor` that returns each habit's `id`.
3. Each row is a `View` with `testID="habit"` and `style={styles.row}`, containing a `Text` with `testID="habitName"` and `style={styles.name}` showing the habit's name.
=== hint
`renderItem={({ item }) => (<View testID="habit" style={styles.row}><Text testID="habitName" style={styles.name}>{item.name}</Text></View>)}`
=== starter
import { useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  // Step 1: add the habits state here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
      {/* Step 1: add the FlatList here */}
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
import { View, Text, FlatList, StyleSheet } from "react-native";

const STARTER_HABITS = [
  { id: "h1", name: "Drink water", done: false },
  { id: "h2", name: "Stretch for 10 min", done: false },
  { id: "h3", name: "Read 20 pages", done: false },
];

export default function App() {
  const [habits, setHabits] = useState(STARTER_HABITS);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌟 My Habits</Text>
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
expr | Three habits are listed | $$(tid("habit")).length === 3
expr | Rows show the habit names | text($$(tid("habitName"))[0]) === "Drink water" && text($$(tid("habitName"))[2]) === "Read 20 pages"
code | Habits are kept in state | /useState\(\s*STARTER_HABITS\s*\)/
code | Uses FlatList with keyExtractor | /<FlatList[\s\S]*keyExtractor=\{/
