---
title: Aligning on the Cross Axis
kind: theory_practice
---
=== theory
`justifyContent` works along the main axis. Its partner, `alignItems`, works along the **cross axis**: horizontally in a column, vertically in a row.

| Value | What happens |
|---|---|
| `"stretch"` | children fill the cross axis (default) |
| `"flex-start"` | lined up at the start |
| `"center"` | centered |
| `"flex-end"` | lined up at the end |

```jsx
const styles = StyleSheet.create({
  petCard: {
    alignItems: "center",   // column: avatar and name centered horizontally
  },
  ownerRow: {
    flexDirection: "row",
    alignItems: "center",   // row: small text lines up with a big emoji
  },
});
```

That default `"stretch"` is why a `View` in a column is as wide as the screen. A child can break the rule for itself with `alignSelf`, e.g. `alignSelf: "flex-end"` pushes just one item to the end.

Tip: the perfect center of a box is `justifyContent: "center"` **plus** `alignItems: "center"`.
=== task
Style a pet profile header:

- `profile` style on the `View` with `testID="profile"`: `alignItems: "center"` (the big emoji, name and breed are centered horizontally).
- `owner` style on the `View` with `testID="owner"`: `flexDirection: "row"` and `alignItems: "center"` (the small text lines up with the middle of the 👩 emoji).
=== hint
`profile: { alignItems: "center" }` and `owner: { flexDirection: "row", alignItems: "center" }`.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View>
      <View testID="profile">
        <Text style={styles.avatar}>🐶</Text>
        <Text style={styles.name}>Biscuit</Text>
        <Text>Golden Retriever · 3 years</Text>
      </View>
      <View testID="owner">
        <Text style={styles.ownerIcon}>👩</Text>
        <Text>Owner: Priya</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    fontSize: 64,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
  },
  ownerIcon: {
    fontSize: 36,
  },
  // Add profile and owner here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View>
      <View testID="profile" style={styles.profile}>
        <Text style={styles.avatar}>🐶</Text>
        <Text style={styles.name}>Biscuit</Text>
        <Text>Golden Retriever · 3 years</Text>
      </View>
      <View testID="owner" style={styles.owner}>
        <Text style={styles.ownerIcon}>👩</Text>
        <Text>Owner: Priya</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    fontSize: 64,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
  },
  ownerIcon: {
    fontSize: 36,
  },
  profile: {
    alignItems: "center",
  },
  owner: {
    flexDirection: "row",
    alignItems: "center",
  },
});
=== tests
expr | The profile centers its children | css(tid("profile")).alignItems === "center" && css(tid("profile")).flexDirection === "column"
expr | The owner line is a row | css(tid("owner")).flexDirection === "row"
expr | The owner row centers items vertically | css(tid("owner")).alignItems === "center"
expr | The owner row shows Owner: Priya | text(tid("owner")).includes("Owner: Priya")
