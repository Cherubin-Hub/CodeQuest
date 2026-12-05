---
title: Show and Hide with a Boolean
kind: theory_practice
---
=== theory
A boolean state is perfect for anything that is either on or off: a hidden hint, an expanded card, a spoiler.

```jsx
const [open, setOpen] = useState(false);

<Pressable onPress={() => setOpen(!open)}>
  <Text>{open ? "Hide forecast" : "Show forecast"}</Text>
</Pressable>
{open && <Text>Sunny, 24°C all week ☀️</Text>}
```

- `setOpen(!open)` flips the value: `false` becomes `true` and back again.
- `{open && <Text>...</Text>}` draws the `Text` only while `open` is `true`. When it's `false`, nothing is rendered at all.
- A ternary `open ? "A" : "B"` picks between two labels.

One React Native gotcha: with `&&`, make sure the left side is a real boolean. `{count && <Text/>}` with `count` equal to `0` would try to draw a bare `0` outside a `Text`, which crashes on a phone.
=== task
Make a recipe card whose ingredients can be shown and hidden:

1. Add a boolean state `showIngredients` that starts as `false`.
2. The `Pressable` with `testID="toggle"` flips it on every press.
3. Its inner `Text` with `testID="toggleLabel"` reads `Show ingredients` while hidden and `Hide ingredients` while shown.
4. Only while shown, render a `Text` with `testID="ingredients"` reading `Oats, banana, honey`.
=== hint
`{showIngredients && <Text testID="ingredients">...</Text>}` and `{showIngredients ? "Hide ingredients" : "Show ingredients"}`.
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Add the showIngredients state here

  return (
    <View style={styles.card}>
      <Text style={styles.title}>🥣 Banana Overnight Oats</Text>
      <Pressable testID="toggle" style={styles.button}>
        <Text testID="toggleLabel" style={styles.buttonText}>Show ingredients</Text>
      </Pressable>
      {/* Show the ingredients Text only when showIngredients is true */}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { margin: 20, padding: 16, borderRadius: 12, backgroundColor: "#fef3c7", gap: 12 },
  title: { fontSize: 20, fontWeight: "700" },
  button: { backgroundColor: "#d97706", padding: 10, borderRadius: 8 },
  buttonText: { color: "white", textAlign: "center" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [showIngredients, setShowIngredients] = useState(false);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>🥣 Banana Overnight Oats</Text>
      <Pressable testID="toggle" style={styles.button} onPress={() => setShowIngredients(!showIngredients)}>
        <Text testID="toggleLabel" style={styles.buttonText}>
          {showIngredients ? "Hide ingredients" : "Show ingredients"}
        </Text>
      </Pressable>
      {showIngredients && <Text testID="ingredients">Oats, banana, honey</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { margin: 20, padding: 16, borderRadius: 12, backgroundColor: "#fef3c7", gap: 12 },
  title: { fontSize: 20, fontWeight: "700" },
  button: { backgroundColor: "#d97706", padding: 10, borderRadius: 8 },
  buttonText: { color: "white", textAlign: "center" },
});
=== tests
expr | Ingredients start hidden | $(tid("ingredients")) === null && text(tid("toggleLabel")) === "Show ingredients"
expr | One press shows them | (await press(tid("toggle")), text(tid("ingredients")) === "Oats, banana, honey" && text(tid("toggleLabel")) === "Hide ingredients")
expr | A second press hides them again | (await press(tid("toggle")), await press(tid("toggle")), $(tid("ingredients")) === null && text(tid("toggleLabel")) === "Show ingredients")
code | Uses useState(false) | /useState\(\s*false\s*\)/
