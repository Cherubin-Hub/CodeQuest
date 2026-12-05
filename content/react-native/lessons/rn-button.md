---
title: The Button Component
kind: theory_practice
---
=== theory
When you just need a standard button quickly, React Native has a ready-made `Button`. It doesn't take children; the label goes in the `title` prop:

```jsx
<Button title="Water plants 💧" onPress={() => console.log("Watered!")} />
<Button title="Order more soil" color="#a16207" onPress={order} />
<Button title="Harvest" disabled onPress={harvest} />
```

- `title` is the text on the button (required).
- `onPress` runs when it's pressed.
- `color` changes the button's main color.
- `disabled` greys it out and ignores presses.

`Button` looks like the platform's own button and can't be styled much (no `style` prop!). That's why many apps use `Pressable` for custom-designed buttons and keep `Button` for simple screens and prototypes.
=== task
Add two `Button`s below the workout text:

1. `testID="start"`, `title="Start workout"`, `color="#16a34a"`, and an `onPress` that logs `Workout started`.
2. `testID="skip"`, `title="Skip rest"`, `disabled`, and an `onPress` that logs `Rest skipped` (it won't run while disabled).

Import `Button` from `"react-native"`.
=== hint
`<Button testID="start" title="Start workout" color="#16a34a" onPress={() => console.log("Workout started")} />`
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🏋️ Upper Body, 30 min</Text>
      {/* Add the two Buttons here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 12 },
  title: { fontSize: 20, fontWeight: "700" },
});
=== solution
import { View, Text, Button, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🏋️ Upper Body, 30 min</Text>
      <Button
        testID="start"
        title="Start workout"
        color="#16a34a"
        onPress={() => console.log("Workout started")}
      />
      <Button
        testID="skip"
        title="Skip rest"
        disabled
        onPress={() => console.log("Rest skipped")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 12 },
  title: { fontSize: 20, fontWeight: "700" },
});
=== tests
code | Uses the Button component | /<Button\b/
expr | The buttons say Start workout and Skip rest | text(tid("start")) === "Start workout" && text(tid("skip")) === "Skip rest"
expr | Start workout logs Workout started | (await press(tid("start")), logs().includes("Workout started"))
expr | Start workout is green | css(tid("start")).backgroundColor === "rgb(22, 163, 74)"
expr | Skip rest is disabled and logs nothing | (await press(tid("skip")), $(tid("skip")).getAttribute("aria-disabled") === "true" && logs().length === 0)
