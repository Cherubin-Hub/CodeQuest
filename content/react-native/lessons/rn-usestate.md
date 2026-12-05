---
title: State with useState
kind: theory_practice
---
=== theory
So far your buttons could only log to the console. To make the **screen** change, you need **state**, and it works exactly like in web React: `useState` comes from `"react"`, not from `"react-native"`.

```jsx
import { useState } from "react";
import { View, Text, Pressable } from "react-native";

export default function App() {
  const [laps, setLaps] = useState(0);

  return (
    <View>
      <Text>Laps swum: {laps}</Text>
      <Pressable onPress={() => setLaps(laps + 1)}>
        <Text>Finish a lap</Text>
      </Pressable>
    </View>
  );
}
```

Every time you call `setLaps`, React re-renders `App` and the new number appears. The only RN twist: the number is inside a `Text`, and the press handler is `onPress`, never `onClick`. Tap the button in the **Preview** and watch the count climb.
=== task
Build a water tracker:

1. Import `useState` from `"react"` and add a state variable `glasses` that starts at `0`.
2. The `Text` with `testID="glasses"` shows `Glasses today: ` followed by the number, e.g. `Glasses today: 0`.
3. Pressing the `Pressable` with `testID="drink"` adds 1 to `glasses`.
=== hint
`const [glasses, setGlasses] = useState(0);` then `onPress={() => setGlasses(glasses + 1)}`.
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Add the glasses state here

  return (
    <View style={styles.screen}>
      <Text testID="glasses" style={styles.count}>Glasses today: 0</Text>
      <Pressable testID="drink" style={styles.button}>
        <Text style={styles.buttonText}>💧 Drink a glass</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  count: { fontSize: 22, fontWeight: "600" },
  button: { backgroundColor: "#0ea5e9", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontSize: 16 },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [glasses, setGlasses] = useState(0);

  return (
    <View style={styles.screen}>
      <Text testID="glasses" style={styles.count}>Glasses today: {glasses}</Text>
      <Pressable testID="drink" style={styles.button} onPress={() => setGlasses(glasses + 1)}>
        <Text style={styles.buttonText}>💧 Drink a glass</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  count: { fontSize: 22, fontWeight: "600" },
  button: { backgroundColor: "#0ea5e9", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontSize: 16 },
});
=== tests
expr | Starts at 0 glasses | text(tid("glasses")) === "Glasses today: 0"
expr | One press shows 1 | (await press(tid("drink")), text(tid("glasses")) === "Glasses today: 1")
expr | Three presses show 3 | (await press(tid("drink")), await press(tid("drink")), await press(tid("drink")), text(tid("glasses")) === "Glasses today: 3")
code | Uses useState | /useState\(\s*0\s*\)/
