---
title: Styling Text
kind: theory_practice
---
=== theory
Text has its own style properties:

```jsx
const styles = StyleSheet.create({
  heading: {
    fontSize: 24,
    fontWeight: "700",   // a string: "400", "600", "700" or "bold"
    color: "#0c4a6e",
    textAlign: "center",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,      // space for each line, in dp
  },
});
```

Here's a big difference from the web: **text styles don't inherit from a `View`**. Setting `color` or `fontSize` on a container `View` does nothing to the `Text` inside it. Put text styles on the `Text` itself.

The one exception is nested `Text`: an inner `Text` *does* inherit from its parent `Text`, which is why only the bold word changed in the chat preview earlier.

Note that `fontWeight` is a **string**, not a number. And `textAlign: "center"` centers the words inside the `Text`'s own box.
=== task
The recipe screen tries to style its text through the container `View`, which doesn't work. Fix it:

- Remove `color` and `fontSize` from `styles.container` (keep its `padding: 16`).
- Add a `title` style for the `Text` with `testID="title"`: `fontSize: 26`, `fontWeight: "700"`, `color: "#7c2d12"`, `textAlign: "center"`.
- Add a `steps` style for the `Text` with `testID="steps"`: `fontSize: 16`, `lineHeight: 24`, `color: "#44403c"`.
=== hint
Text styles go on the `Text`: `<Text testID="title" style={styles.title}>`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text testID="title">🍝 Lemon Garlic Pasta</Text>
      <Text testID="steps">
        Boil the pasta. Warm olive oil with sliced garlic. Toss everything with lemon zest, juice and a handful of parsley.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    color: "#7c2d12",
    fontSize: 26,
  },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text testID="title" style={styles.title}>🍝 Lemon Garlic Pasta</Text>
      <Text testID="steps" style={styles.steps}>
        Boil the pasta. Warm olive oil with sliced garlic. Toss everything with lemon zest, juice and a handful of parsley.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#7c2d12",
    textAlign: "center",
  },
  steps: {
    fontSize: 16,
    lineHeight: 24,
    color: "#44403c",
  },
});
=== tests
expr | The title is 26px, bold, brown and centered | css(tid("title")).fontSize === "26px" && css(tid("title")).fontWeight === "700" && css(tid("title")).color === "rgb(124, 45, 18)" && css(tid("title")).textAlign === "center"
expr | The steps have size 16, line height 24 and a stone color | css(tid("steps")).fontSize === "16px" && css(tid("steps")).lineHeight === "24px" && css(tid("steps")).color === "rgb(68, 64, 60)"
expr | The container no longer sets text styles | styles.container.color === undefined && styles.container.fontSize === undefined && styles.container.padding === 16
expr | fontWeight is written as a string | styles.title.fontWeight === "700"
