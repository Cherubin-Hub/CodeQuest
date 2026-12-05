---
title: Recap: Touch and Buttons
kind: mastery
---
=== theory
Quick recap:

- Tappable things use `onPress`, never `onClick`.
- `Pressable` is a fully stylable touch box; `TouchableOpacity` fades when pressed; `Button` is a ready-made button with `title`, `color` and `disabled`.
- To pass a value, wrap the call: `onPress={() => move("up")}`.
- A component can receive a function as a prop and hand it to `onPress`.

Let's build a tiny game controller! 🎮
=== task
Build the controller.

**`PadButton`** receives `id`, `label` and `onPress`. It returns a `TouchableOpacity` with `testID={id}`, `style={styles.pad}`, `activeOpacity={0.7}` and `onPress={onPress}`, containing a `Text` with `style={styles.padText}` showing the label.

**`App`** uses the `move(direction)` function that's already written:
- Inside the `View` with `style={styles.padRow}`, render four `PadButton`s, in order: id `left` label `⬅️`, id `up` label `⬆️`, id `down` label `⬇️`, id `right` label `➡️`. Each one calls `move` with its id (for example `move("left")`).
- Below the row, add a `Button` with `testID="jump"`, `title="Jump"` and `color="#e11d48"` whose `onPress` logs `Jump!`.
=== hint
`<PadButton id="up" label="⬆️" onPress={() => move("up")} />`. Inside `PadButton`, pass the prop straight through: `onPress={onPress}`.
=== starter
import { View, Text, StyleSheet } from "react-native";

function move(direction) {
  console.log("Moved " + direction);
}

// Create the PadButton component here

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🕹️ Pixel Quest</Text>
      <View style={styles.padRow}>
        {/* Four PadButtons: left, up, down, right */}
      </View>
      {/* Jump Button */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 16, alignItems: "center" },
  title: { fontSize: 22, fontWeight: "700" },
  padRow: { flexDirection: "row", gap: 8 },
  pad: { width: 56, height: 56, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#1f2937" },
  padText: { fontSize: 24 },
});
=== solution
import { View, Text, TouchableOpacity, Button, StyleSheet } from "react-native";

function move(direction) {
  console.log("Moved " + direction);
}

function PadButton({ id, label, onPress }) {
  return (
    <TouchableOpacity testID={id} style={styles.pad} activeOpacity={0.7} onPress={onPress}>
      <Text style={styles.padText}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🕹️ Pixel Quest</Text>
      <View style={styles.padRow}>
        <PadButton id="left" label="⬅️" onPress={() => move("left")} />
        <PadButton id="up" label="⬆️" onPress={() => move("up")} />
        <PadButton id="down" label="⬇️" onPress={() => move("down")} />
        <PadButton id="right" label="➡️" onPress={() => move("right")} />
      </View>
      <Button testID="jump" title="Jump" color="#e11d48" onPress={() => console.log("Jump!")} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 24, gap: 16, alignItems: "center" },
  title: { fontSize: 22, fontWeight: "700" },
  padRow: { flexDirection: "row", gap: 8 },
  pad: { width: 56, height: 56, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#1f2937" },
  padText: { fontSize: 24 },
});
=== tests
expr | The pad shows four arrows in order | ["left", "up", "down", "right"].map(id => text(tid(id))).join("") === "⬅️⬆️⬇️➡️" && logs().length === 0
expr | Arrows call move with their direction | (await press(tid("up")), await press(tid("left")), await press(tid("right")), logs().join(",") === "Moved up,Moved left,Moved right")
expr | Jump logs Jump! | (await press(tid("jump")), text(tid("jump")) === "Jump" && logs().join(",") === "Jump!")
expr | PadButton passes onPress through | (await render(PadButton, { id: "star", label: "⭐", onPress: () => console.log("Star power") }), await press(tid("star")), text(tid("star")) === "⭐" && logs().includes("Star power"))
code | PadButton uses TouchableOpacity | /<TouchableOpacity\b/
