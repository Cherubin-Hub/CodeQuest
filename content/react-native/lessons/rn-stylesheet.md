---
title: Styling with StyleSheet
kind: theory_practice
---
=== theory
React Native has no CSS files and no `className`. Styles are plain JavaScript objects, written in **camelCase** (`backgroundColor`, not `background-color`), passed to a component's `style` prop.

The usual way to organise them is `StyleSheet.create`, placed at the bottom of the file:

```jsx
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.badge}>
      <Text style={styles.label}>Level 7</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: "#fde68a", padding: 12 },
  label: { fontSize: 18 },
});
```

Each key (`badge`, `label`) is a named style you apply with `style={styles.badge}`. `StyleSheet.create` checks your style names and keeps everything in one tidy place. You can still write inline `style={{ ... }}` for a quick one-off, but named styles are easier to read and reuse. Watch the Preview change as you edit a value!
=== task
Style the plant card using `StyleSheet.create`:

- Add a `card` style with `backgroundColor: "#dcfce7"` and `padding: 16`, and apply it to the `View` with `testID="card"`.
- Add a `name` style with `fontSize: 22`, and apply it to the `Text` with `testID="name"`.
- Keep the `Text` with `testID="water"` as it is.
=== hint
Inside `StyleSheet.create({ ... })` add `card: { backgroundColor: "#dcfce7", padding: 16 }` and `name: { fontSize: 22 }`, then use `style={styles.card}` and `style={styles.name}`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card">
      <Text testID="name">🌿 Monstera</Text>
      <Text testID="water">Water every 7 days</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Add the card and name styles here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card" style={styles.card}>
      <Text testID="name" style={styles.name}>🌿 Monstera</Text>
      <Text testID="water">Water every 7 days</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#dcfce7",
    padding: 16,
  },
  name: {
    fontSize: 22,
  },
});
=== tests
code | Uses StyleSheet.create | /StyleSheet\.create\(/
expr | styles.card has the right color and padding | styles.card.backgroundColor === "#dcfce7" && styles.card.padding === 16
expr | The card is light green with 16px padding | css(tid("card")).backgroundColor === "rgb(220, 252, 231)" && css(tid("card")).paddingTop === "16px"
expr | The plant name is 22px | css(tid("name")).fontSize === "22px" && text(tid("name")) === "🌿 Monstera"
