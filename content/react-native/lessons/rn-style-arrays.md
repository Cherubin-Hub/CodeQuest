---
title: Combining Styles with Arrays
kind: theory_practice
---
=== theory
The `style` prop also accepts an **array** of styles. They are merged from left to right, so later styles win when they set the same property:

```jsx
<Text style={[styles.tag, styles.urgent]}>Feed the cat</Text>
```

This is how you build variations: one base style plus small extras. Because falsy values like `false` and `null` are simply skipped, you can add a style **conditionally**:

```jsx
function Song({ title, liked }) {
  return <Text style={[styles.song, liked && styles.liked]}>{title}</Text>;
}

const styles = StyleSheet.create({
  song: { fontSize: 16, color: "#334155" },
  liked: { color: "#e11d48" },
});
```

When `liked` is `true`, `styles.liked` joins the array and its `color` overrides the base color. When it's `false`, the array is `[styles.song, false]` and only the base style applies. No string juggling like `className` on the web!
=== task
`TaskRow` shows one to-do item. Right now every row uses only `styles.task`.

Change the `Text` in `TaskRow` (it has `testID="row"`) to use a style array: always `styles.task`, plus `styles.done` only when the `done` prop is `true`.

The styles are already written: `task` is `fontSize: 18` with dark color `#111827`, and `done` sets the color to grey `#9ca3af`. Don't change them.
=== hint
`style={[styles.task, done && styles.done]}`
=== starter
import { View, Text, StyleSheet } from "react-native";

function TaskRow({ label, done }) {
  return (
    <Text testID="row" style={styles.task}>
      {done ? "✓ " : "○ "}{label}
    </Text>
  );
}

export default function App() {
  return (
    <View>
      <TaskRow label="Water the plants" done={true} />
      <TaskRow label="Stretch for 10 minutes" done={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  task: {
    fontSize: 18,
    color: "#111827",
  },
  done: {
    color: "#9ca3af",
  },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

function TaskRow({ label, done }) {
  return (
    <Text testID="row" style={[styles.task, done && styles.done]}>
      {done ? "✓ " : "○ "}{label}
    </Text>
  );
}

export default function App() {
  return (
    <View>
      <TaskRow label="Water the plants" done={true} />
      <TaskRow label="Stretch for 10 minutes" done={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  task: {
    fontSize: 18,
    color: "#111827",
  },
  done: {
    color: "#9ca3af",
  },
});
=== tests
code | Uses a style array | /style=\{\[\s*styles\.task/
expr | A done row is grey and still 18px | (await render(TaskRow, { label: "Read a chapter", done: true }), css(tid("row")).color === "rgb(156, 163, 175)" && css(tid("row")).fontSize === "18px")
expr | An unfinished row stays dark | (await render(TaskRow, { label: "Call grandma", done: false }), css(tid("row")).color === "rgb(17, 24, 39)" && text(tid("row")) === "○ Call grandma")
expr | App shows two rows, the first one grey | $$(tid("row")).length === 2 && css($$(tid("row"))[0]).color === "rgb(156, 163, 175)" && css($$(tid("row"))[1]).color === "rgb(17, 24, 39)"
