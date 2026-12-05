---
title: Side Effects with useEffect
kind: theory_practice
---
=== theory
Rendering should only *describe* the screen. Work that reaches outside the component, like logging, saving, starting a timer or loading data, is a **side effect**, and it belongs in `useEffect`:

```jsx
import { useState, useEffect } from "react";

const [song, setSong] = useState("Sunrise");

useEffect(() => {
  console.log("Playing " + song);
}, [song]);
```

React runs the effect function **after** the screen has been drawn. The array at the end is the **dependency array**, and it decides *when* the effect runs again:

| Dependency array | The effect runs... |
|---|---|
| `[song]` | after the first render, then whenever `song` changes |
| `[]` | once, after the first render |
| left out | after every render (rarely what you want) |

So if some other state changes (say a `volume` slider), the effect above stays quiet. It only re-runs when one of its dependencies changes. Open the **Console** tab to watch effects fire.
=== task
In this plant app, log which plant is being viewed, but only when the plant changes.

1. Import `useEffect` from `"react"`.
2. Add an effect that runs `console.log("Now viewing " + plant)`, with `[plant]` as its dependency array.
3. Remove the `console.log` from the component body: right now it runs on every render, even when you press `Like`.

When the app opens the console should show `Now viewing Fern`. Pressing `testID="pick-cactus"` logs `Now viewing Cactus`, but pressing `testID="like"` must not log anything.
=== hint
`useEffect(() => { console.log("Now viewing " + plant); }, [plant]);` goes right after the `useState` lines.
=== starter
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [plant, setPlant] = useState("Fern");
  const [likes, setLikes] = useState(0);

  // Move this into a useEffect that only runs when plant changes
  console.log("Now viewing " + plant);

  return (
    <View style={styles.screen}>
      <Text testID="plant" style={styles.title}>🪴 {plant}</Text>
      <Text testID="likes">{likes} likes</Text>
      <View style={styles.row}>
        <Pressable testID="pick-fern" style={styles.chip} onPress={() => setPlant("Fern")}>
          <Text>Fern</Text>
        </Pressable>
        <Pressable testID="pick-cactus" style={styles.chip} onPress={() => setPlant("Cactus")}>
          <Text>Cactus</Text>
        </Pressable>
        <Pressable testID="like" style={styles.chip} onPress={() => setLikes(likes + 1)}>
          <Text>♥ Like</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#dcfce7" },
});
=== solution
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [plant, setPlant] = useState("Fern");
  const [likes, setLikes] = useState(0);

  useEffect(() => {
    console.log("Now viewing " + plant);
  }, [plant]);

  return (
    <View style={styles.screen}>
      <Text testID="plant" style={styles.title}>🪴 {plant}</Text>
      <Text testID="likes">{likes} likes</Text>
      <View style={styles.row}>
        <Pressable testID="pick-fern" style={styles.chip} onPress={() => setPlant("Fern")}>
          <Text>Fern</Text>
        </Pressable>
        <Pressable testID="pick-cactus" style={styles.chip} onPress={() => setPlant("Cactus")}>
          <Text>Cactus</Text>
        </Pressable>
        <Pressable testID="like" style={styles.chip} onPress={() => setLikes(likes + 1)}>
          <Text>♥ Like</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: "#dcfce7" },
});
=== tests
code | Uses useEffect | /useEffect\(/
expr | Logs Now viewing Fern when the app opens | logs().join("|") === "Now viewing Fern"
expr | Picking Cactus logs Now viewing Cactus | (await press(tid("pick-cactus")), logs().join("|") === "Now viewing Fern|Now viewing Cactus")
expr | Liking does not log again | (await press(tid("like")), await press(tid("like")), text(tid("likes")) === "2 likes" && logs().length === 1)
code | The effect depends on plant | /\}\s*,\s*\[\s*plant\s*\]\s*\)/
