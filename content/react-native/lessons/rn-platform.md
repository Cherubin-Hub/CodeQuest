---
title: iOS, Android and Platform
kind: theory_practice
---
=== theory
One React Native codebase runs on iPhone and Android, but sometimes you want small differences: a taller header under the iPhone notch, different wording, a shadow on iOS and `elevation` on Android. The `Platform` module tells you where the app is running:

```jsx
import { Platform, Text } from "react-native";

<Text>You're on {Platform.OS}</Text>

const backHint = Platform.select({
  ios: "Swipe right to go back",
  android: "Tap the back arrow",
  default: "Use the back button",
});
```

- `Platform.OS` is `"ios"`, `"android"` or `"web"`.
- `Platform.select({...})` returns the value for the current platform, or `default` if there's no matching key.

It works inside styles too: `paddingTop: Platform.OS === "ios" ? 48 : 16`.

**In CodeQuest** the Preview runs on react-native-web, so `Platform.OS` is `"web"` and `Platform.select` picks `default`. On a real phone the same code would choose the `ios` or `android` value.
=== task
Make this weather screen platform-aware. Import `Platform` from `"react-native"`.

1. The `Text` with `testID="os"` shows `Running on ` followed by `Platform.OS` (in the Preview: `Running on web`). Don't type the word `web` yourself.
2. The `Text` with `testID="tip"` shows the result of `Platform.select` with these values:
   - `ios`: `Pull down to refresh`
   - `android`: `Swipe down to refresh`
   - `default`: `Press R to refresh`
3. In `styles.header` (the `View` with `testID="header"`), set `paddingTop` to `48` on iOS and `16` everywhere else, using `Platform.OS === "ios"`.
=== hint
`const tip = Platform.select({ ios: "...", android: "...", default: "..." });` then `<Text testID="tip">{tip}</Text>`.
=== starter
import { View, Text, StyleSheet } from "react-native";

// Use Platform.select to pick the refresh tip here

export default function App() {
  return (
    <View style={styles.screen}>
      <View testID="header" style={styles.header}>
        <Text style={styles.title}>⛅ Lisbon · 21°</Text>
      </View>
      <Text testID="os">Running on ...</Text>
      <Text testID="tip">...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 8 },
  header: { paddingTop: 0, paddingHorizontal: 16, paddingBottom: 16, backgroundColor: "#38bdf8" },
  title: { fontSize: 24, fontWeight: "700", color: "white" },
});
=== solution
import { View, Text, StyleSheet, Platform } from "react-native";

const tip = Platform.select({
  ios: "Pull down to refresh",
  android: "Swipe down to refresh",
  default: "Press R to refresh",
});

export default function App() {
  return (
    <View style={styles.screen}>
      <View testID="header" style={styles.header}>
        <Text style={styles.title}>⛅ Lisbon · 21°</Text>
      </View>
      <Text testID="os">Running on {Platform.OS}</Text>
      <Text testID="tip">{tip}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 8 },
  header: {
    paddingTop: Platform.OS === "ios" ? 48 : 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#38bdf8",
  },
  title: { fontSize: 24, fontWeight: "700", color: "white" },
});
=== tests
expr | Shows Running on web | text(tid("os")) === "Running on web"
nocode | Uses Platform.OS instead of typing web | /Running on web/
expr | The tip comes from the default value | text(tid("tip")) === "Press R to refresh"
code | Uses Platform.select with ios and android values | /Platform\.select\(\s*\{[\s\S]*ios\s*:[\s\S]*android\s*:[\s\S]*default\s*:/
expr | The header has 16 top padding in the Preview | css(tid("header")).paddingTop === "16px"
code | paddingTop is 48 on iOS, 16 elsewhere | /paddingTop:\s*Platform\.OS\s*===\s*["']ios["']\s*\?\s*48\s*:\s*16/
