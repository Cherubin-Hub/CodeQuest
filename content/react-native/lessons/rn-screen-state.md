---
title: Switching Screens with State
kind: theory_practice
---
=== theory
Phone apps are made of **screens**: a home screen, a settings screen, a detail screen. There's no URL bar and no links, so how do you move between them?

The simplest way is one piece of state that remembers which screen is showing, and an `if` that picks what to return:

```jsx
const [screen, setScreen] = useState("home");

if (screen === "profile") {
  return (
    <View>
      <Text>Your profile</Text>
      <Pressable onPress={() => setScreen("home")}>
        <Text>Back</Text>
      </Pressable>
    </View>
  );
}

return (
  <View>
    <Text>Home</Text>
    <Pressable onPress={() => setScreen("profile")}>
      <Text>Open profile</Text>
    </Pressable>
  </View>
);
```

Pressing a button changes `screen`, React re-renders, and a completely different screen appears. Real apps usually use a navigation library such as **React Navigation** or **Expo Router**, which adds headers, swipe-back gestures and history. You'll meet those later; under the hood the idea is the same: state decides which screen you see.
=== task
Give this music player a settings screen.

1. Add a state value `screen` that starts as `"home"`.
2. The home screen (`testID="homeScreen"`) already exists. Make its `Pressable` with `testID="toSettings"` set `screen` to `"settings"`.
3. When `screen` is `"settings"`, return a different `View` with `testID="settingsScreen"` instead. It contains a `Text` saying `Settings` and a `Pressable` with `testID="toHome"` and the text `Back`, which sets `screen` back to `"home"`.
=== hint
Put `if (screen === "settings") { return (...); }` before the home screen's `return`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Add the screen state here

  // If screen is "settings", return the settings screen here

  return (
    <View testID="homeScreen" style={styles.screen}>
      <Text style={styles.title}>🎵 Now Playing</Text>
      <Text>Midnight Drive · Neon Owls</Text>
      <Pressable testID="toSettings" style={styles.button}>
        <Text style={styles.buttonText}>Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  button: { backgroundColor: "#7c3aed", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [screen, setScreen] = useState("home");

  if (screen === "settings") {
    return (
      <View testID="settingsScreen" style={styles.screen}>
        <Text style={styles.title}>Settings</Text>
        <Pressable testID="toHome" style={styles.button} onPress={() => setScreen("home")}>
          <Text style={styles.buttonText}>Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View testID="homeScreen" style={styles.screen}>
      <Text style={styles.title}>🎵 Now Playing</Text>
      <Text>Midnight Drive · Neon Owls</Text>
      <Pressable testID="toSettings" style={styles.button} onPress={() => setScreen("settings")}>
        <Text style={styles.buttonText}>Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  button: { backgroundColor: "#7c3aed", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
});
=== tests
expr | The app starts on the home screen only | $(tid("homeScreen")) !== null && $(tid("settingsScreen")) === null
expr | Settings opens the settings screen instead | (await press(tid("toSettings")), $(tid("settingsScreen")) !== null && $(tid("homeScreen")) === null)
expr | The settings screen says Settings | (await press(tid("toSettings")), text(tid("settingsScreen")).startsWith("Settings"))
expr | Back returns to the home screen | (await press(tid("toSettings")), await press(tid("toHome")), $(tid("homeScreen")) !== null && $(tid("settingsScreen")) === null)
code | Uses a screen state | /useState\(\s*["']home["']\s*\)/
