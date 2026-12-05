---
title: Padding, Margin and Gap
kind: theory_practice
---
=== theory
Three tools control breathing room:

- **`padding`**: space *inside* a box, between its border and its children.
- **`margin`**: space *outside* a box, pushing neighbours away.
- **`gap`**: space *between* the children of a flex container, without touching the outer edges.

Each comes in handy variants. `paddingHorizontal` sets left and right together, `paddingVertical` top and bottom; `marginHorizontal`, `marginVertical` and side-specific ones like `marginTop` work the same way.

```jsx
const styles = StyleSheet.create({
  ticket: {
    paddingHorizontal: 20,  // left + right
    paddingVertical: 12,    // top + bottom
    marginBottom: 16,       // space below the ticket
  },
  tags: {
    flexDirection: "row",
    gap: 8,                 // 8 between each tag, none at the ends
  },
});
```

`gap` saves you from adding a margin to every child and then removing it from the last one. There are also `rowGap` and `columnGap` if you need different spacing in each direction.
=== task
Give the travel card some room:

- `card` (on `testID="card"`): `paddingHorizontal: 20`, `paddingVertical: 12`, `margin: 16`, `backgroundColor: "#fff7ed"`.
- `tags` (on `testID="tags"`): `flexDirection: "row"` and `gap: 8`.
=== hint
`card: { paddingHorizontal: 20, paddingVertical: 12, margin: 16, backgroundColor: "#fff7ed" }` and `tags: { flexDirection: "row", gap: 8 }`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card">
      <Text style={styles.city}>🗼 Weekend in Paris</Text>
      <Text>2 nights · 3 museums · 1 boat ride</Text>
      <View testID="tags">
        <Text style={styles.tag}>Culture</Text>
        <Text style={styles.tag}>Food</Text>
        <Text style={styles.tag}>Walks</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  city: {
    fontSize: 20,
    fontWeight: "700",
  },
  tag: {
    backgroundColor: "#fed7aa",
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  // Add card and tags here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="card" style={styles.card}>
      <Text style={styles.city}>🗼 Weekend in Paris</Text>
      <Text>2 nights · 3 museums · 1 boat ride</Text>
      <View testID="tags" style={styles.tags}>
        <Text style={styles.tag}>Culture</Text>
        <Text style={styles.tag}>Food</Text>
        <Text style={styles.tag}>Walks</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  city: {
    fontSize: 20,
    fontWeight: "700",
  },
  tag: {
    backgroundColor: "#fed7aa",
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  card: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    margin: 16,
    backgroundColor: "#fff7ed",
  },
  tags: {
    flexDirection: "row",
    gap: 8,
  },
});
=== tests
expr | The card has 20 padding on the sides and 12 on top and bottom | css(tid("card")).paddingLeft === "20px" && css(tid("card")).paddingRight === "20px" && css(tid("card")).paddingTop === "12px" && css(tid("card")).paddingBottom === "12px"
expr | The card has a 16 margin and a peach background | css(tid("card")).marginTop === "16px" && css(tid("card")).marginLeft === "16px" && css(tid("card")).backgroundColor === "rgb(255, 247, 237)"
expr | The tags are a row with a gap of 8 | css(tid("tags")).flexDirection === "row" && styles.tags.gap === 8
code | Uses paddingHorizontal and paddingVertical | /paddingHorizontal:\s*20[\s\S]*paddingVertical:\s*12|paddingVertical:\s*12[\s\S]*paddingHorizontal:\s*20/
