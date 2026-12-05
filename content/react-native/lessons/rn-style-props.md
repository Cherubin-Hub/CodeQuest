---
title: Style and Variant Props
kind: theory_practice
---
=== theory
A reusable component has its own default look, but callers often want to tweak it. Two common patterns:

**1. A `style` prop merged with an array.** Later items win, so the caller's style overrides the defaults:

```jsx
function Chip({ label, style }) {
  return (
    <View style={[styles.chip, style]}>
      <Text>{label}</Text>
    </View>
  );
}

<Chip label="Vegan" style={{ backgroundColor: "#bbf7d0" }} />
```

If no `style` is passed it's `undefined`, and React Native simply skips it.

**2. A variant prop** like `size="large"` that switches on an extra style with `&&`:

```jsx
<Text style={[styles.text, size === "large" && styles.bigText]}>
```

When the condition is `false`, that array item is ignored. Variant props keep the choices limited and consistent, while `style` allows one-off changes.
=== task
Finish the `Tag` component for a music app. It receives `label`, `size` and `style` props.

- The outer `View` (`testID="tag"`) uses `style={[styles.tag, style]}` so a caller's style is merged in.
- The inner `Text` (`testID="tagLabel"`) shows the `label`. Its style is `styles.label`, plus `styles.large` when `size` is `"large"`.

`App` already uses three tags; the Preview should show one big tag and one pink tag.
=== hint
On the Text: `style={[styles.label, size === "large" && styles.large]}`.
=== starter
import { View, Text, StyleSheet } from "react-native";

function Tag({ label, size, style }) {
  // Merge the style prop, and use styles.large when size is "large"
  return (
    <View testID="tag" style={styles.tag}>
      <Text testID="tagLabel" style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <View style={styles.row}>
      <Tag label="Jazz" />
      <Tag label="Lo-fi" size="large" />
      <Tag label="Pop" style={{ backgroundColor: "#fbcfe8" }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, padding: 16, alignItems: "center" },
  tag: { backgroundColor: "#e0e7ff", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  label: { fontSize: 14, color: "#312e81" },
  large: { fontSize: 20, fontWeight: "700" },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

function Tag({ label, size, style }) {
  return (
    <View testID="tag" style={[styles.tag, style]}>
      <Text testID="tagLabel" style={[styles.label, size === "large" && styles.large]}>
        {label}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <View style={styles.row}>
      <Tag label="Jazz" />
      <Tag label="Lo-fi" size="large" />
      <Tag label="Pop" style={{ backgroundColor: "#fbcfe8" }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, padding: 16, alignItems: "center" },
  tag: { backgroundColor: "#e0e7ff", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  label: { fontSize: 14, color: "#312e81" },
  large: { fontSize: 20, fontWeight: "700" },
});
=== tests
expr | A plain tag keeps the default look | (await render(Tag, { label: "Rock" }), text(tid("tagLabel")) === "Rock" && css(tid("tagLabel")).fontSize === "14px" && css(tid("tag")).backgroundColor === "rgb(224, 231, 255)")
expr | size="large" makes the label 20px | (await render(Tag, { label: "Rock", size: "large" }), css(tid("tagLabel")).fontSize === "20px")
expr | The style prop overrides the background | (await render(Tag, { label: "Rock", style: { backgroundColor: "#fde68a" } }), css(tid("tag")).backgroundColor === "rgb(253, 230, 138)")
code | Merges styles with an array | /style=\{\[\s*styles\.tag\s*,\s*style\s*\]\}/
