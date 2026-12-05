---
title: Several State Values
kind: theory_practice
---
=== theory
A screen often tracks more than one thing. Just call `useState` once per value; each one is independent.

```jsx
const [score, setScore] = useState(0);
const [lives, setLives] = useState(3);

<Pressable onPress={() => setScore((s) => s + 10)}>
  <Text>Collect a star ⭐</Text>
</Pressable>
<Pressable onPress={() => setLives((l) => l - 1)}>
  <Text>Hit an asteroid ☄️</Text>
</Pressable>
```

Notice `setScore((s) => s + 10)`. Instead of a value you pass an **updater function**: React hands it the latest state and uses what it returns. This is the safe way to change state based on its previous value, especially if you update it more than once in a single press:

```jsx
setScore((s) => s + 10);
setScore((s) => s + 10); // really adds 20
```

With `setScore(score + 10)` written twice, both lines would read the same old `score`, and you'd only get +10.
=== task
Build a workout tracker with two state values, both starting at `0`: `reps` and `sets`.

1. `Text` `testID="reps"` shows `Reps: ` and the number; `Text` `testID="sets"` shows `Sets: ` and the number.
2. `Pressable` `testID="addRep"` adds 1 rep using an updater function.
3. `Pressable` `testID="finishSet"` adds 1 to `sets` and resets `reps` to `0`.
4. `Pressable` `testID="bonus"` adds **2** reps by calling the updater `(r) => r + 1` twice in the same handler.
=== hint
`setReps((r) => r + 1)` adds one. For finishing a set: `setSets((s) => s + 1); setReps(0);`.
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Add reps and sets state here

  return (
    <View style={styles.screen}>
      <Text testID="reps" style={styles.big}>Reps: 0</Text>
      <Text testID="sets" style={styles.big}>Sets: 0</Text>
      <View style={styles.row}>
        <Pressable testID="addRep" style={styles.button}>
          <Text style={styles.buttonText}>+1 rep</Text>
        </Pressable>
        <Pressable testID="bonus" style={styles.button}>
          <Text style={styles.buttonText}>+2 bonus</Text>
        </Pressable>
        <Pressable testID="finishSet" style={styles.button}>
          <Text style={styles.buttonText}>Finish set</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 8 },
  big: { fontSize: 24, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8, marginTop: 12 },
  button: { backgroundColor: "#7c3aed", padding: 10, borderRadius: 8 },
  buttonText: { color: "white" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [reps, setReps] = useState(0);
  const [sets, setSets] = useState(0);

  function addBonus() {
    setReps((r) => r + 1);
    setReps((r) => r + 1);
  }

  function finishSet() {
    setSets((s) => s + 1);
    setReps(0);
  }

  return (
    <View style={styles.screen}>
      <Text testID="reps" style={styles.big}>Reps: {reps}</Text>
      <Text testID="sets" style={styles.big}>Sets: {sets}</Text>
      <View style={styles.row}>
        <Pressable testID="addRep" style={styles.button} onPress={() => setReps((r) => r + 1)}>
          <Text style={styles.buttonText}>+1 rep</Text>
        </Pressable>
        <Pressable testID="bonus" style={styles.button} onPress={addBonus}>
          <Text style={styles.buttonText}>+2 bonus</Text>
        </Pressable>
        <Pressable testID="finishSet" style={styles.button} onPress={finishSet}>
          <Text style={styles.buttonText}>Finish set</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 8 },
  big: { fontSize: 24, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8, marginTop: 12 },
  button: { backgroundColor: "#7c3aed", padding: 10, borderRadius: 8 },
  buttonText: { color: "white" },
});
=== tests
expr | Starts at 0 reps and 0 sets | text(tid("reps")) === "Reps: 0" && text(tid("sets")) === "Sets: 0"
expr | +1 rep twice shows 2 reps | (await press(tid("addRep")), await press(tid("addRep")), text(tid("reps")) === "Reps: 2")
expr | Bonus adds 2 reps | (await press(tid("addRep")), await press(tid("bonus")), text(tid("reps")) === "Reps: 3")
expr | Finishing a set counts it and resets reps | (await press(tid("addRep")), await press(tid("finishSet")), await press(tid("finishSet")), text(tid("sets")) === "Sets: 2" && text(tid("reps")) === "Reps: 0")
code | Uses an updater function | /set\w+\(\s*\(?\s*\w+\s*\)?\s*=>\s*\w+\s*\+\s*1\s*\)/
