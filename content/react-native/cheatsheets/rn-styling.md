## StyleSheet.create
```jsx
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.box}>
      <Text style={styles.label}>Hydrate 💧</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: "#e0f2fe", padding: 16 },
  label: { fontSize: 18 },
});
```
Styles are JS objects in **camelCase**. No CSS files, no `className`.

## Style arrays
```jsx
<Text style={[styles.item, isDone && styles.done]}>Walk the dog</Text>
```
Merged left to right; later styles win. `false`/`null` are skipped.

## Units and colors
```jsx
card: {
  width: 120,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "tomato",
  backgroundColor: "rgba(0, 0, 0, 0.1)",
}
```
| Value | Meaning |
|---|---|
| `16` | 16 density-independent pixels |
| `"#1e293b"` | hex color |
| `"tomato"` | named color |
| `"rgba(0, 0, 0, 0.5)"` | color with opacity |

## Text styles
```jsx
title: {
  fontSize: 22,
  fontWeight: "700",
  color: "#334155",
  textAlign: "center",
  lineHeight: 28,
}
```
Text styles go on the `Text`. They do **not** inherit from a `View` (only from a parent `Text`).

| Property | Example |
|---|---|
| `fontWeight` | `"400"`, `"700"`, `"bold"` (a string) |
| `textAlign` | `"left"`, `"center"`, `"right"` |
