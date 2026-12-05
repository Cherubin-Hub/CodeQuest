---
title: Recap: Layout with Flexbox
kind: mastery
---
=== theory
Quick recap of React Native layout:

- Views are flex containers that stack in a **column** by default; `flexDirection: "row"` puts children side by side.
- `justifyContent` spreads children along the main axis; `alignItems` aligns them on the cross axis.
- `flex` shares free space: `flex: 1` fills, `flex: 2` takes twice as much.
- `padding`, `margin` and `gap` add room inside, outside and between.
=== task
Build a space-game screen with a header, a body and a footer:

- `screen` (root, `testID="screen"`): `flex: 1`, `backgroundColor: "#0b1026"`.
- `header` (`testID="header"`): `flexDirection: "row"`, `justifyContent: "space-between"`, `alignItems: "center"`, `padding: 16`.
- `body` (`testID="body"`): `flex: 1`, `justifyContent: "center"`, `alignItems: "center"`.
- `footer` (`testID="footer"`): `flexDirection: "row"`, `justifyContent: "center"`, `gap: 12`, `paddingVertical: 20`.

The texts and their styles are already written; only add these four styles and apply them.
=== hint
Header and footer are rows; the body uses `flex: 1` plus both centering properties to put the rocket in the middle.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen">
      <View testID="header">
        <Text style={styles.label}>⭐ 1,250</Text>
        <Text style={styles.label}>Level 4</Text>
        <Text style={styles.label}>❤️ 3</Text>
      </View>
      <View testID="body">
        <Text style={styles.rocket}>🚀</Text>
      </View>
      <View testID="footer">
        <Text style={styles.button}>⬅️</Text>
        <Text style={styles.button}>🔥</Text>
        <Text style={styles.button}>➡️</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: "#e0e7ff",
    fontSize: 16,
  },
  rocket: {
    fontSize: 72,
  },
  button: {
    fontSize: 32,
  },
  // Add screen, header, body and footer here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen" style={styles.screen}>
      <View testID="header" style={styles.header}>
        <Text style={styles.label}>⭐ 1,250</Text>
        <Text style={styles.label}>Level 4</Text>
        <Text style={styles.label}>❤️ 3</Text>
      </View>
      <View testID="body" style={styles.body}>
        <Text style={styles.rocket}>🚀</Text>
      </View>
      <View testID="footer" style={styles.footer}>
        <Text style={styles.button}>⬅️</Text>
        <Text style={styles.button}>🔥</Text>
        <Text style={styles.button}>➡️</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: "#e0e7ff",
    fontSize: 16,
  },
  rocket: {
    fontSize: 72,
  },
  button: {
    fontSize: 32,
  },
  screen: {
    flex: 1,
    backgroundColor: "#0b1026",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  body: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 20,
  },
});
=== tests
expr | The screen fills the phone with a dark background | css(tid("screen")).flexGrow === "1" && css(tid("screen")).backgroundColor === "rgb(11, 16, 38)"
expr | The header is a spaced-out, centered row with padding | css(tid("header")).flexDirection === "row" && css(tid("header")).justifyContent === "space-between" && css(tid("header")).alignItems === "center" && css(tid("header")).paddingTop === "16px"
expr | The body fills the space and centers the rocket | css(tid("body")).flexGrow === "1" && css(tid("body")).justifyContent === "center" && css(tid("body")).alignItems === "center"
expr | The footer is a centered row with a 12 gap and vertical padding | css(tid("footer")).flexDirection === "row" && css(tid("footer")).justifyContent === "center" && styles.footer.gap === 12 && css(tid("footer")).paddingTop === "20px" && css(tid("footer")).paddingLeft !== "20px"
