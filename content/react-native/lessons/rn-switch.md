---
title: The Switch Component
kind: theory_practice
---
=== theory
Settings screens are full of on/off toggles. React Native gives you a ready-made one: `Switch`. It has no state of its own, so you control it with two props:

```jsx
const [silent, setSilent] = useState(false);

<Switch value={silent} onValueChange={setSilent} />
<Text>{silent ? "Silent mode 🔕" : "Ringer on 🔔"}</Text>
```

- `value` is the current boolean (from state).
- `onValueChange` is called with the **new** boolean when the user flips it. Because `setSilent` already takes a boolean, you can pass it directly.

On the web a `Switch` doesn't exist as an HTML tag, so react-native-web draws a sliding track that looks like the phone version. You can tint it with `trackColor={{ false: "#ccc", true: "#22c55e" }}` and `thumbColor`. Flip the one in the **Preview**!
=== task
Build a dark-mode setting:

1. Add a boolean state `darkMode` that starts as `false`.
2. Render a `Switch` with `testID="darkSwitch"`, `value={darkMode}` and an `onValueChange` that updates the state.
3. The `Text` with `testID="modeLabel"` reads `Dark mode: off` or `Dark mode: on`.
4. The outer `View` with `testID="screen"` uses `styles.light` when off and `styles.dark` when on (already defined: `dark` has background `#111827`).
=== hint
`<Switch testID="darkSwitch" value={darkMode} onValueChange={setDarkMode} />` and `style={darkMode ? styles.dark : styles.light}`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  // Add the darkMode state here

  return (
    <View testID="screen" style={styles.light}>
      <View style={styles.row}>
        <Text testID="modeLabel" style={styles.label}>Dark mode: off</Text>
        {/* Add the Switch here */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  light: { flex: 1, padding: 24, backgroundColor: "#f9fafb" },
  dark: { flex: 1, padding: 24, backgroundColor: "#111827" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "white", padding: 12, borderRadius: 10 },
  label: { fontSize: 16 },
});
=== solution
import { useState } from "react";
import { View, Text, Switch, StyleSheet } from "react-native";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <View testID="screen" style={darkMode ? styles.dark : styles.light}>
      <View style={styles.row}>
        <Text testID="modeLabel" style={styles.label}>Dark mode: {darkMode ? "on" : "off"}</Text>
        <Switch testID="darkSwitch" value={darkMode} onValueChange={setDarkMode} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  light: { flex: 1, padding: 24, backgroundColor: "#f9fafb" },
  dark: { flex: 1, padding: 24, backgroundColor: "#111827" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "white", padding: 12, borderRadius: 10 },
  label: { fontSize: 16 },
});
=== tests
expr | Starts off | text(tid("modeLabel")) === "Dark mode: off" && $(tid("darkSwitch") + " input").checked === false
expr | Flipping the Switch turns it on | (await click(tid("darkSwitch") + " input"), text(tid("modeLabel")) === "Dark mode: on" && $(tid("darkSwitch") + " input").checked === true)
expr | The screen turns dark | (await click(tid("darkSwitch") + " input"), css(tid("screen")).backgroundColor === "rgb(17, 24, 39)")
expr | Flipping twice turns it off again | (await click(tid("darkSwitch") + " input"), await click(tid("darkSwitch") + " input"), text(tid("modeLabel")) === "Dark mode: off")
code | Uses onValueChange | /onValueChange=\{/
