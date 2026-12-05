---
title: Safe Areas and Screen Layout
kind: theory_practice
---
=== theory
Modern phones have notches, camera holes and rounded corners. Content placed at the very top can hide behind them. `SafeAreaView` adds just enough padding to keep its children in the **safe** part of the screen:

```jsx
<SafeAreaView style={{ flex: 1 }}>
  <View style={styles.header}>...</View>
  <View style={{ flex: 1 }}>...</View>
  <View style={styles.footer}>...</View>
</SafeAreaView>
```

This is the classic phone screen layout:

- the root takes the **whole screen** with `flex: 1`
- a header at the top and a footer at the bottom keep their natural height
- the body in the middle gets `flex: 1`, so it stretches to fill everything left over

On the web (our Preview) there's no notch, so `SafeAreaView` behaves like a plain `View`. On iPhones it makes the difference between a polished app and one with a clock covering the title. (Big real apps often use the `react-native-safe-area-context` library for more control.)
=== task
Build a weather screen:

- Root: a `SafeAreaView` with `testID="screen"` and `style={styles.screen}`.
- Inside it, in this order:
  1. a `View` with `testID="header"` and `style={styles.header}` containing a `Text` that says `☀️ Sunny Side`
  2. a `View` with `testID="body"` and `style={styles.body}` containing a `Text` that says `Today: 23°C, light breeze`
  3. a `View` with `testID="footer"` and `style={styles.footer}` containing a `Text` that says `Updated 5 min ago`

Then add `flex: 1` to both `styles.screen` and `styles.body`.
=== hint
Import `SafeAreaView`. In the StyleSheet: `screen: { flex: 1, backgroundColor: "#e0f2fe" }` and `body: { flex: 1, ... }`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View>
      {/* Build the screen: SafeAreaView with header, body and footer */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: "#e0f2fe" },
  header: { padding: 16, backgroundColor: "#0284c7" },
  body: { padding: 16, justifyContent: "center", alignItems: "center" },
  footer: { padding: 12, alignItems: "center", backgroundColor: "#bae6fd" },
});
=== solution
import { SafeAreaView, View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <SafeAreaView testID="screen" style={styles.screen}>
      <View testID="header" style={styles.header}>
        <Text>☀️ Sunny Side</Text>
      </View>
      <View testID="body" style={styles.body}>
        <Text>Today: 23°C, light breeze</Text>
      </View>
      <View testID="footer" style={styles.footer}>
        <Text>Updated 5 min ago</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#e0f2fe" },
  header: { padding: 16, backgroundColor: "#0284c7" },
  body: { flex: 1, padding: 16, justifyContent: "center", alignItems: "center" },
  footer: { padding: 12, alignItems: "center", backgroundColor: "#bae6fd" },
});
=== tests
code | Uses SafeAreaView | /<SafeAreaView\b/
expr | Header, body and footer are in order inside the screen | $$(tid("screen") + " > *").map(el => el.getAttribute("data-testid")).join(",") === "header,body,footer"
expr | The texts are correct | text(tid("header")) === "☀️ Sunny Side" && text(tid("body")) === "Today: 23°C, light breeze" && text(tid("footer")) === "Updated 5 min ago"
expr | The screen and body both use flex: 1 | styles.screen.flex === 1 && styles.body.flex === 1 && css(tid("body")).flexGrow === "1"
