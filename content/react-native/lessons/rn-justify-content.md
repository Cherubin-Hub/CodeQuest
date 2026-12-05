---
title: Spacing Along the Main Axis
kind: theory_practice
---
=== theory
`justifyContent` decides how children are spread along the **main axis**: top to bottom in a column, left to right in a row.

| Value | What happens |
|---|---|
| `"flex-start"` | packed at the start (default) |
| `"center"` | packed in the middle |
| `"flex-end"` | packed at the end |
| `"space-between"` | first and last at the edges, equal gaps between |
| `"space-around"` | equal space around each child |
| `"space-evenly"` | exactly equal gaps everywhere |

```jsx
const styles = StyleSheet.create({
  scoreBar: {
    flexDirection: "row",
    justifyContent: "space-between", // ❤️ on the left, ⭐ on the right
  },
  splash: {
    height: 200,
    justifyContent: "center",        // column: centered vertically
  },
});
```

Remember that the axis follows `flexDirection`: in a default column, `justifyContent: "center"` centers things **vertically**. The container also needs room to spread into, so a fixed `height` (or `flex: 1`, coming soon) helps you see the effect in the Preview.
=== task
Lay out a music player:

- Give the `View` with `testID="art"` a style `art` with `height: 160`, `backgroundColor: "#ede9fe"` and `justifyContent: "center"` (so the note sits in the vertical middle).
- Give the `View` with `testID="controls"` a style `controls` with `flexDirection: "row"` and `justifyContent: "space-between"` (so ⏮ is at the left edge and ⏭ at the right).
=== hint
`art: { height: 160, backgroundColor: "#ede9fe", justifyContent: "center" }` and `controls: { flexDirection: "row", justifyContent: "space-between" }`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View>
      <View testID="art">
        <Text style={styles.note}>🎵</Text>
      </View>
      <Text style={styles.song}>Ocean Lights · Aria Bloom</Text>
      <View testID="controls">
        <Text style={styles.button}>⏮</Text>
        <Text style={styles.button}>⏯</Text>
        <Text style={styles.button}>⏭</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    fontSize: 48,
    textAlign: "center",
  },
  song: {
    fontSize: 16,
    padding: 12,
  },
  button: {
    fontSize: 28,
  },
  // Add art and controls here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View>
      <View testID="art" style={styles.art}>
        <Text style={styles.note}>🎵</Text>
      </View>
      <Text style={styles.song}>Ocean Lights · Aria Bloom</Text>
      <View testID="controls" style={styles.controls}>
        <Text style={styles.button}>⏮</Text>
        <Text style={styles.button}>⏯</Text>
        <Text style={styles.button}>⏭</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    fontSize: 48,
    textAlign: "center",
  },
  song: {
    fontSize: 16,
    padding: 12,
  },
  button: {
    fontSize: 28,
  },
  art: {
    height: 160,
    backgroundColor: "#ede9fe",
    justifyContent: "center",
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
=== tests
expr | The art box is 160 tall, lilac and centers its content | css(tid("art")).height === "160px" && css(tid("art")).backgroundColor === "rgb(237, 233, 254)" && css(tid("art")).justifyContent === "center"
expr | The controls are a row | css(tid("controls")).flexDirection === "row"
expr | The controls are spread with space-between | css(tid("controls")).justifyContent === "space-between"
expr | All three controls are present | text(tid("controls")).includes("⏮") && text(tid("controls")).includes("⏯") && text(tid("controls")).includes("⏭")
