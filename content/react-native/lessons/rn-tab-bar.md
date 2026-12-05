---
title: Building a Bottom Tab Bar
kind: theory_practice
---
=== theory
Many apps have a **tab bar** at the bottom of the screen: a row of buttons that swap the main content. You can build a simple one with what you already know: a `tab` state, a row of `Pressable`s, and a style array to highlight the active tab.

```jsx
const [tab, setTab] = useState("feed");

<View style={styles.screen}>
  <View style={styles.content}>
    <Text>{tab === "feed" ? "Latest posts" : "Your messages"}</Text>
  </View>
  <View style={styles.tabBar}>
    <Pressable
      style={[styles.tab, tab === "feed" && styles.activeTab]}
      onPress={() => setTab("feed")}
    >
      <Text>Feed</Text>
    </Pressable>
    {/* ...more tabs */}
  </View>
</View>
```

The layout trick: the screen has `flex: 1`, the content area has `flex: 1` so it takes all the free space, and that pushes the tab bar to the bottom. The tab bar uses `flexDirection: "row"`, and each tab gets `flex: 1` so they share the width equally. Navigation libraries offer ready-made tab bars, but they work just like this.
=== task
Finish the fitness app's tab bar.

1. Add a state value `tab` that starts as `"today"`.
2. The `Text` with `testID="content"` shows a different message per tab:
   - `"today"` → `6,240 steps today`
   - `"stats"` → `Best week: 52,000 steps`
   - `"profile"` → `Runner since 2024`
3. In the tab bar (`styles.tabBar`, already a row), make the three tabs (`testID="tab-today"`, `"tab-stats"`, `"tab-profile"`) set `tab` to `"today"`, `"stats"` and `"profile"` when pressed.
4. Give the active tab the extra style `styles.activeTab` using a style array, e.g. `style={[styles.tab, tab === "today" && styles.activeTab]}`.
=== hint
Make a small object `const messages = { today: "...", stats: "...", profile: "..." };` and show `messages[tab]`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Add the tab state here

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text testID="content" style={styles.message}>6,240 steps today</Text>
      </View>
      <View style={styles.tabBar}>
        {/* Wire up the tabs and highlight the active one */}
        <Pressable testID="tab-today" style={styles.tab}>
          <Text>🏃 Today</Text>
        </Pressable>
        <Pressable testID="tab-stats" style={styles.tab}>
          <Text>📊 Stats</Text>
        </Pressable>
        <Pressable testID="tab-profile" style={styles.tab}>
          <Text>👤 Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, justifyContent: "center", alignItems: "center" },
  message: { fontSize: 22, fontWeight: "700" },
  tabBar: { flexDirection: "row", borderTopWidth: 1, borderColor: "#e5e7eb" },
  tab: { flex: 1, alignItems: "center", paddingVertical: 14 },
  activeTab: { backgroundColor: "#dcfce7" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const messages = {
  today: "6,240 steps today",
  stats: "Best week: 52,000 steps",
  profile: "Runner since 2024",
};

export default function App() {
  const [tab, setTab] = useState("today");

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text testID="content" style={styles.message}>{messages[tab]}</Text>
      </View>
      <View style={styles.tabBar}>
        <Pressable
          testID="tab-today"
          style={[styles.tab, tab === "today" && styles.activeTab]}
          onPress={() => setTab("today")}
        >
          <Text>🏃 Today</Text>
        </Pressable>
        <Pressable
          testID="tab-stats"
          style={[styles.tab, tab === "stats" && styles.activeTab]}
          onPress={() => setTab("stats")}
        >
          <Text>📊 Stats</Text>
        </Pressable>
        <Pressable
          testID="tab-profile"
          style={[styles.tab, tab === "profile" && styles.activeTab]}
          onPress={() => setTab("profile")}
        >
          <Text>👤 Profile</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, justifyContent: "center", alignItems: "center" },
  message: { fontSize: 22, fontWeight: "700" },
  tabBar: { flexDirection: "row", borderTopWidth: 1, borderColor: "#e5e7eb" },
  tab: { flex: 1, alignItems: "center", paddingVertical: 14 },
  activeTab: { backgroundColor: "#dcfce7" },
});
=== tests
expr | Starts on the Today tab | text(tid("content")) === "6,240 steps today" && css(tid("tab-today")).backgroundColor === "rgb(220, 252, 231)"
expr | The Stats tab shows the best week | (await press(tid("tab-stats")), text(tid("content")) === "Best week: 52,000 steps")
expr | The Profile tab shows the profile message | (await press(tid("tab-profile")), text(tid("content")) === "Runner since 2024")
expr | Only the pressed tab is highlighted | (await press(tid("tab-stats")), css(tid("tab-stats")).backgroundColor === "rgb(220, 252, 231)" && css(tid("tab-today")).backgroundColor !== "rgb(220, 252, 231)")
expr | The tab bar is a row | css(tid("tab-today")).flexGrow === "1" && css($(tid("tab-today")).parentElement).flexDirection === "row"
