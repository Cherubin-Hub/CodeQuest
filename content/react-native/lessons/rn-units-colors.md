---
title: Units, Colors and Borders
kind: theory_practice
---
=== theory
In React Native, sizes are **plain numbers** with no `px`, `em` or `%` strings needed. `padding: 16` means 16 *density-independent pixels*: the device scales them so a box looks about the same size on a small phone and a sharp high-resolution one.

Colors are strings, and you can use several formats:

```jsx
const styles = StyleSheet.create({
  ticket: {
    backgroundColor: "#0f172a",          // hex
    borderColor: "orange",               // color name
    borderWidth: 2,                      // border thickness
    borderRadius: 14,                    // rounded corners
  },
  stamp: {
    backgroundColor: "rgba(255, 255, 255, 0.15)", // see-through white
  },
});
```

There's no `border: 2px solid orange` shorthand: set `borderWidth` and `borderColor` separately (borders are solid by default). `borderRadius` rounds all four corners; a large value on a square box makes a circle. `rgba` is great for soft overlays because the last number is the opacity, from `0` (invisible) to `1` (solid).
=== task
Turn the plain box into a wallet card. In `StyleSheet.create`:

- `card` (on `testID="card"`): `backgroundColor: "#1e3a8a"`, `borderRadius: 16`, `borderWidth: 2`, `borderColor: "gold"`, `padding: 20`.
- `chip` (on `testID="chip"`): `backgroundColor: "rgba(255, 255, 255, 0.2)"`, `borderRadius: 6`, `width: 40`, `height: 28`.

Both `style` props are already in place; only fill in the styles.
=== hint
Numbers have no units: `borderRadius: 16`, not `"16px"`. Colors are strings: `"gold"`, `"#1e3a8a"`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card" style={styles.card}>
      <View testID="chip" style={styles.chip} />
      <Text>💳 Travel Wallet</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    // Add the card styles here
  },
  chip: {
    // Add the chip styles here
  },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card" style={styles.card}>
      <View testID="chip" style={styles.chip} />
      <Text>💳 Travel Wallet</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1e3a8a",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "gold",
    padding: 20,
  },
  chip: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 6,
    width: 40,
    height: 28,
  },
});
=== tests
expr | The card is dark blue with 20px padding | css(tid("card")).backgroundColor === "rgb(30, 58, 138)" && css(tid("card")).paddingLeft === "20px"
expr | The card has a 2px gold border and rounded corners | styles.card.borderWidth === 2 && styles.card.borderColor === "gold" && styles.card.borderRadius === 16
expr | The chip is a see-through white 40×28 box | css(tid("chip")).backgroundColor === "rgba(255, 255, 255, 0.2)" && css(tid("chip")).width === "40px" && css(tid("chip")).height === "28px"
expr | The chip has 6px rounded corners | styles.chip.borderRadius === 6
nocode | Sizes are numbers, not px strings | /["']\d+px["']/
