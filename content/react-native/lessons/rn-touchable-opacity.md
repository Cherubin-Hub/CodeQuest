---
title: TouchableOpacity
kind: theory_practice
---
=== theory
`TouchableOpacity` is another way to make something tappable. When you press it, it **fades** a little, giving instant feedback without any extra code:

```jsx
<TouchableOpacity activeOpacity={0.5} onPress={() => console.log("Next track ⏭")} style={styles.round}>
  <Text>⏭</Text>
</TouchableOpacity>
```

`activeOpacity` sets how see-through it gets while held: `1` means no fade, `0.2` is very faint (the default is `0.2`).

So which should you pick?

| Component | Best for |
|---|---|
| `Button` | Quick, standard buttons with little styling |
| `TouchableOpacity` | Custom buttons that should simply fade on press |
| `Pressable` | Full control (different styles while pressed, long presses) |

All three use `onPress`. Newer code tends to prefer `Pressable`, but you'll see `TouchableOpacity` in lots of real apps.
=== task
Turn the play button of this music player into a `TouchableOpacity`:

- `testID="playButton"`
- `style={styles.play}`
- `activeOpacity={0.6}`
- an `onPress` that logs `Playing: Midnight Drive`

Keep the `Text` with `▶ Play` inside it. Import `TouchableOpacity` from `"react-native"`.
=== hint
Replace the `View` with `<TouchableOpacity testID="playButton" style={styles.play} activeOpacity={0.6} onPress={...}>`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.cover}>🎵</Text>
      <Text style={styles.song}>Midnight Drive</Text>
      {/* Make this a TouchableOpacity that logs when pressed */}
      <View testID="playButton" style={styles.play}>
        <Text style={styles.playText}>▶ Play</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, alignItems: "center", gap: 12 },
  cover: { fontSize: 80 },
  song: { fontSize: 20, fontWeight: "700" },
  play: { paddingVertical: 12, paddingHorizontal: 32, borderRadius: 999, backgroundColor: "#7c3aed" },
  playText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
});
=== solution
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.cover}>🎵</Text>
      <Text style={styles.song}>Midnight Drive</Text>
      <TouchableOpacity
        testID="playButton"
        style={styles.play}
        activeOpacity={0.6}
        onPress={() => console.log("Playing: Midnight Drive")}
      >
        <Text style={styles.playText}>▶ Play</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, alignItems: "center", gap: 12 },
  cover: { fontSize: 80 },
  song: { fontSize: 20, fontWeight: "700" },
  play: { paddingVertical: 12, paddingHorizontal: 32, borderRadius: 999, backgroundColor: "#7c3aed" },
  playText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
});
=== tests
code | Uses TouchableOpacity | /<TouchableOpacity\b/
code | Sets activeOpacity to 0.6 | /activeOpacity=\{\s*0?\.6\s*\}/
expr | Pressing play logs Playing: Midnight Drive | (await press(tid("playButton")), logs().includes("Playing: Midnight Drive"))
expr | The button keeps its label and purple style | text(tid("playButton")) === "▶ Play" && css(tid("playButton")).backgroundColor === "rgb(124, 58, 237)"
