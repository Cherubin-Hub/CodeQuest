---
title: Passing Arguments on Press
kind: theory_practice
---
=== theory
Often several buttons share one function and only differ by a value: which size, which color, which answer. Wrap the call in an arrow function so you can pass that value:

```jsx
function pickSize(size) {
  console.log("Coffee size: " + size);
}

<Pressable onPress={() => pickSize("small")}>...</Pressable>
<Pressable onPress={() => pickSize("large")}>...</Pressable>
```

⚠️ A classic mistake is writing `onPress={pickSize("small")}`. Without the arrow, `pickSize` runs **immediately while the screen renders**, not when the button is pressed, and `onPress` receives its return value (`undefined`).

If a function needs no arguments you can pass it directly: `onPress={refresh}`, with no `()`.
=== task
The theme picker has a `choose(color)` function that logs `Theme: ` plus the color. Give each of the three `Pressable`s an `onPress` that calls `choose` with its color:

- `testID="pick-green"` calls `choose("green")`
- `testID="pick-blue"` calls `choose("blue")`
- `testID="pick-orange"` calls `choose("orange")`

Nothing should be logged until a button is pressed.
=== hint
`onPress={() => choose("green")}`. Don't forget the `() =>`.
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

function choose(color) {
  console.log("Theme: " + color);
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Pick a theme</Text>
      <View style={styles.row}>
        {/* Add an onPress to each Pressable */}
        <Pressable testID="pick-green" style={[styles.swatch, styles.green]}>
          <Text style={styles.label}>Green</Text>
        </Pressable>
        <Pressable testID="pick-blue" style={[styles.swatch, styles.blue]}>
          <Text style={styles.label}>Blue</Text>
        </Pressable>
        <Pressable testID="pick-orange" style={[styles.swatch, styles.orange]}>
          <Text style={styles.label}>Orange</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 16 },
  title: { fontSize: 20, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  swatch: { flex: 1, paddingVertical: 20, borderRadius: 12, alignItems: "center" },
  green: { backgroundColor: "#22c55e" },
  blue: { backgroundColor: "#3b82f6" },
  orange: { backgroundColor: "#f97316" },
  label: { color: "#ffffff", fontWeight: "700" },
});
=== solution
import { View, Text, Pressable, StyleSheet } from "react-native";

function choose(color) {
  console.log("Theme: " + color);
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Pick a theme</Text>
      <View style={styles.row}>
        <Pressable testID="pick-green" style={[styles.swatch, styles.green]} onPress={() => choose("green")}>
          <Text style={styles.label}>Green</Text>
        </Pressable>
        <Pressable testID="pick-blue" style={[styles.swatch, styles.blue]} onPress={() => choose("blue")}>
          <Text style={styles.label}>Blue</Text>
        </Pressable>
        <Pressable testID="pick-orange" style={[styles.swatch, styles.orange]} onPress={() => choose("orange")}>
          <Text style={styles.label}>Orange</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 16 },
  title: { fontSize: 20, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  swatch: { flex: 1, paddingVertical: 20, borderRadius: 12, alignItems: "center" },
  green: { backgroundColor: "#22c55e" },
  blue: { backgroundColor: "#3b82f6" },
  orange: { backgroundColor: "#f97316" },
  label: { color: "#ffffff", fontWeight: "700" },
});
=== tests
expr | Nothing is logged while rendering | logs().length === 0
expr | Blue logs Theme: blue | (await press(tid("pick-blue")), logs().join(",") === "Theme: blue")
expr | Green then orange log in order | (await press(tid("pick-green")), await press(tid("pick-orange")), logs().join(",") === "Theme: green,Theme: orange")
code | Uses an arrow function to pass the color | /onPress=\{\s*\(\)\s*=>\s*choose\(/
