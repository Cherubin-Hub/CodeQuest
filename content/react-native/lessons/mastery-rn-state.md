---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put state to work! You'll combine a number, a boolean `Switch` and conditional styling in one little music player screen. 🎧 Take it one testID at a time and check the **Preview** as you go.
=== task
Build a music player volume panel:

1. State `volume` starts at `5`. `Text` `testID="volume"` shows `Volume: 5` (the current number).
2. `Pressable` `testID="up"` raises the volume by 1 but never above `10`. `Pressable` `testID="down"` lowers it by 1 but never below `0`.
3. State `muted` starts as `false`, controlled by a `Switch` with `testID="mute"`.
4. While muted, the `volume` Text reads `Muted 🔇` instead, and pressing `up`/`down` still changes the hidden volume (unmuting shows the new number).
5. When the volume is `10` and not muted, the `volume` Text also uses `styles.loud` (red color `#dc2626`) on top of `styles.label`, using a style array.
=== hint
`setVolume((v) => Math.min(10, v + 1))` keeps it in range. For the style: `style={[styles.label, !muted && volume === 10 && styles.loud]}`.
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Your state here

  return (
    <View style={styles.screen}>
      <Text style={styles.song}>🎵 Midnight Drive</Text>
      {/* Volume text, buttons and mute Switch here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 16, alignItems: "center" },
  song: { fontSize: 20, fontWeight: "700" },
  label: { fontSize: 28, color: "#111827" },
  loud: { color: "#dc2626" },
  row: { flexDirection: "row", gap: 12, alignItems: "center" },
  button: { backgroundColor: "#1f2937", width: 48, height: 48, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  buttonText: { color: "white", fontSize: 22 },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, Switch, StyleSheet } from "react-native";

export default function App() {
  const [volume, setVolume] = useState(5);
  const [muted, setMuted] = useState(false);

  return (
    <View style={styles.screen}>
      <Text style={styles.song}>🎵 Midnight Drive</Text>
      <Text testID="volume" style={[styles.label, !muted && volume === 10 && styles.loud]}>
        {muted ? "Muted 🔇" : `Volume: ${volume}`}
      </Text>
      <View style={styles.row}>
        <Pressable testID="down" style={styles.button} onPress={() => setVolume((v) => Math.max(0, v - 1))}>
          <Text style={styles.buttonText}>−</Text>
        </Pressable>
        <Pressable testID="up" style={styles.button} onPress={() => setVolume((v) => Math.min(10, v + 1))}>
          <Text style={styles.buttonText}>+</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        <Text>Mute</Text>
        <Switch testID="mute" value={muted} onValueChange={setMuted} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 16, alignItems: "center" },
  song: { fontSize: 20, fontWeight: "700" },
  label: { fontSize: 28, color: "#111827" },
  loud: { color: "#dc2626" },
  row: { flexDirection: "row", gap: 12, alignItems: "center" },
  button: { backgroundColor: "#1f2937", width: 48, height: 48, borderRadius: 24, justifyContent: "center", alignItems: "center" },
  buttonText: { color: "white", fontSize: 22 },
});
=== tests
expr | Starts at volume 5 | text(tid("volume")) === "Volume: 5"
expr | Up and down change the volume | (await press(tid("up")), await press(tid("up")), await press(tid("down")), text(tid("volume")) === "Volume: 6")
expr | Volume stops at 10 and turns red | (await press(tid("up")), await press(tid("up")), await press(tid("up")), await press(tid("up")), await press(tid("up")), await press(tid("up")), text(tid("volume")) === "Volume: 10" && css(tid("volume")).color === "rgb(220, 38, 38)")
expr | Volume stops at 0 | (await press(tid("down")), await press(tid("down")), await press(tid("down")), await press(tid("down")), await press(tid("down")), await press(tid("down")), text(tid("volume")) === "Volume: 0" && css(tid("volume")).color === "rgb(17, 24, 39)")
expr | Mute hides the number but keeps changes | (await click(tid("mute") + " input"), await press(tid("down")), text(tid("volume")) === "Muted 🔇" && (await click(tid("mute") + " input"), text(tid("volume")) === "Volume: 4"))
