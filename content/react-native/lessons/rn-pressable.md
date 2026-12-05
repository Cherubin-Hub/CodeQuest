---
title: Pressable and onPress
kind: theory_practice
---
=== theory
Phones don't have mouse clicks, they have **presses**. In React Native you make something tappable by wrapping it in `Pressable` and giving it an `onPress` function (not `onClick`!):

```jsx
<Pressable onPress={() => console.log("Snack time! 🥕")} style={styles.button}>
  <Text>Feed the bunny</Text>
</Pressable>
```

`Pressable` is just a box that reacts to touch. It has no look of its own, so you style it like a `View` and put a `Text` inside for the label.

You haven't learned state yet, so for now handlers will **log** a message. Press the button in the Preview, then open the **Console** tab to see your message appear. (Pressable can also change style while held down with `style={({ pressed }) => ...}`, a trick for later.)
=== task
The photo app has a `❤️ Like` button that does nothing yet. Give the `Pressable` (`testID="likeButton"`) an `onPress` that logs exactly `Liked the photo!` with `console.log`.
=== hint
`onPress={() => console.log("Liked the photo!")}`
=== starter
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.photo}>🌅</Text>
      {/* Add onPress to the Pressable */}
      <Pressable testID="likeButton" style={styles.button}>
        <Text style={styles.label}>❤️ Like</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, alignItems: "center", gap: 16 },
  photo: { fontSize: 96 },
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 24, backgroundColor: "#ffe4e6" },
  label: { fontSize: 16, fontWeight: "600", color: "#be123c" },
});
=== solution
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.photo}>🌅</Text>
      <Pressable
        testID="likeButton"
        style={styles.button}
        onPress={() => console.log("Liked the photo!")}
      >
        <Text style={styles.label}>❤️ Like</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, alignItems: "center", gap: 16 },
  photo: { fontSize: 96 },
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 24, backgroundColor: "#ffe4e6" },
  label: { fontSize: 16, fontWeight: "600", color: "#be123c" },
});
=== tests
expr | Nothing is logged before pressing | logs().length === 0
expr | Pressing logs Liked the photo! | (await press(tid("likeButton")), logs().includes("Liked the photo!"))
expr | Each press logs once | (await press(tid("likeButton")), await press(tid("likeButton")), logs().filter(l => l === "Liked the photo!").length === 2)
code | Uses onPress | /onPress=\{/
nocode | Doesn't use onClick | /onClick/
