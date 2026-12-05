---
title: Rows and Columns
kind: theory_practice
---
=== theory
Every `View` in React Native is a **flexbox container** already; you never write `display: "flex"`. But there's a twist for web developers: the default `flexDirection` is **`"column"`**, not `"row"`. Children stack from top to bottom, which suits tall phone screens.

To lay children out side by side, set `flexDirection: "row"`:

```jsx
<View style={styles.toolbar}>
  <Text>🏠</Text>
  <Text>🔍</Text>
  <Text>👤</Text>
</View>

const styles = StyleSheet.create({
  toolbar: { flexDirection: "row" },
});
```

The direction you choose sets the **main axis**: vertical for `"column"`, horizontal for `"row"`. The other direction is the **cross axis**. Keep this in mind: the next lessons align things along these two axes. You can also use `"column-reverse"` and `"row-reverse"` to flip the order.

Look at the Preview: without any style, the three stats below sit on top of each other.
=== task
The fitness screen has a title and three stats. Make the stats sit in a row:

- Add a `stats` style with `flexDirection: "row"` and apply it to the `View` with `testID="stats"`.
- Leave the outer `View` (`testID="screen"`) as a column (the default), so the title stays above the row.
=== hint
In `StyleSheet.create` add `stats: { flexDirection: "row" }`, then `style={styles.stats}` on the stats `View`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen">
      <Text style={styles.title}>Today</Text>
      <View testID="stats">
        <Text style={styles.stat}>👟 8,240</Text>
        <Text style={styles.stat}>📍 6.1 km</Text>
        <Text style={styles.stat}>🔥 410 kcal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  stat: {
    fontSize: 16,
    padding: 8,
  },
  // Add the stats style here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen">
      <Text style={styles.title}>Today</Text>
      <View testID="stats" style={styles.stats}>
        <Text style={styles.stat}>👟 8,240</Text>
        <Text style={styles.stat}>📍 6.1 km</Text>
        <Text style={styles.stat}>🔥 410 kcal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "700",
  },
  stat: {
    fontSize: 16,
    padding: 8,
  },
  stats: {
    flexDirection: "row",
  },
});
=== tests
expr | The stats are laid out in a row | css(tid("stats")).flexDirection === "row"
expr | The screen is still a column | css(tid("screen")).flexDirection === "column"
expr | The row holds all three stats | text(tid("stats")).includes("8,240") && text(tid("stats")).includes("6.1 km") && text(tid("stats")).includes("410 kcal")
code | Sets flexDirection: "row" in a style | /flexDirection:\s*["']row["']/
