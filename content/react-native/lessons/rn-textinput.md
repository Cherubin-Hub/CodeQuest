---
title: Controlled TextInput
kind: theory_practice
---
=== theory
`TextInput` is React Native's text box (like `<input>` on the web). The big difference is the event: instead of `onChange` with `e.target.value`, you use **`onChangeText`**, which hands you the new text string directly.

```jsx
const [city, setCity] = useState("");

<TextInput
  value={city}
  onChangeText={setCity}
  style={styles.input}
/>
<Text>Weather for: {city}</Text>
```

This is a **controlled** input: the text lives in state, `value` shows it, and every keystroke goes back into state through `onChangeText`. Because `setCity` already takes a string, you can pass it straight in.

A bare `TextInput` has no border on a phone, so it's easy to miss! Give it a style like `borderWidth: 1` and some `padding`. Type in the **Preview** and the `Text` updates letter by letter.
=== task
Build a pet name tag:

1. Add a state variable `petName` starting as `""`.
2. Make the `TextInput` with `testID="nameInput"` controlled with `value` and `onChangeText`.
3. The `Text` with `testID="tag"` shows `🐾 ` followed by the name, e.g. `🐾 Mochi`.
=== hint
`const [petName, setPetName] = useState("");` then `value={petName} onChangeText={setPetName}` and `🐾 {petName}` in the Text.
=== starter
import { View, Text, TextInput, StyleSheet } from "react-native";

export default function App() {
  // Add petName state here

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Your pet's name</Text>
      <TextInput testID="nameInput" style={styles.input} />
      <Text testID="tag" style={styles.tag}>🐾 </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  label: { fontSize: 16, color: "#4b5563" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, fontSize: 16 },
  tag: { fontSize: 26, fontWeight: "700", marginTop: 12 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

export default function App() {
  const [petName, setPetName] = useState("");

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Your pet's name</Text>
      <TextInput testID="nameInput" style={styles.input} value={petName} onChangeText={setPetName} />
      <Text testID="tag" style={styles.tag}>🐾 {petName}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  label: { fontSize: 16, color: "#4b5563" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, fontSize: 16 },
  tag: { fontSize: 26, fontWeight: "700", marginTop: 12 },
});
=== tests
expr | Typing Mochi updates the tag | (await type(tid("nameInput"), "Mochi"), text(tid("tag")) === "🐾 Mochi")
expr | Typing Pepper updates the tag | (await type(tid("nameInput"), "Pepper"), text(tid("tag")) === "🐾 Pepper" && $(tid("nameInput")).value === "Pepper")
code | Uses onChangeText | /onChangeText=\{/
code | The input is controlled | /value=\{petName\}/
nocode | No web onChange | /onChange=\{/
