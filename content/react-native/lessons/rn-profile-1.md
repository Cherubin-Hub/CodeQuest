---
title: Step 1: The Plant Header
kind: theory_practice
xp: 15
---
=== theory
Let's build a **Plant Profile** screen for a plant-care app, one piece at a time. 🪴

All the information lives in one `plant` object at the top of the file. The screen reads from it, so if the data changes, the screen follows:

```jsx
<Text>{plant.emoji}</Text>
```

Real apps load this kind of data from a server; here it's written by hand. In this first step you'll build the header: a big emoji, the plant's name and its nickname. The styles are already in the StyleSheet for you.
=== task
Inside the `profile` View, add a `View` with `testID="header"` and `style={styles.header}` containing three `Text`s, in this order:

1. `testID="emoji"`, `style={styles.emoji}`: shows `plant.emoji`
2. `testID="name"`, `style={styles.name}`: shows `plant.name`
3. `testID="nickname"`, `style={styles.nickname}`: shows `aka ` followed by `plant.nickname` (for example `aka Monty`)

Read every value from the `plant` object; don't type `Monstera` or `Monty` in the JSX.
=== hint
`<Text testID="nickname" style={styles.nickname}>aka {plant.nickname}</Text>`
=== starter
import { View, Text, StyleSheet } from "react-native";

const plant = {
  name: "Monstera",
  nickname: "Monty",
  emoji: "🪴",
  species: "Monstera deliciosa",
  room: "Living room",
  water: "Weekly",
  sun: "Bright, indirect",
  height: "1.2 m",
  tips: [
    "Water when the top 5 cm of soil is dry",
    "Wipe the big leaves with a damp cloth",
    "Turn the pot a little every week",
    "Keep it away from cold drafts",
  ],
};

export default function App() {
  return (
    <View testID="profile" style={styles.screen}>
      {/* Step 1: add the header here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 16, backgroundColor: "#f0fdf4" },
  header: { alignItems: "center", gap: 4 },
  emoji: { fontSize: 64 },
  name: { fontSize: 28, fontWeight: "700", color: "#14532d" },
  nickname: { fontSize: 16, color: "#4d7c0f" },
  card: { padding: 14, borderRadius: 12, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#bbf7d0" },
  cardLabel: { fontSize: 12, color: "#6b7280" },
  cardValue: { fontSize: 16, fontWeight: "600", color: "#14532d" },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 13, color: "#166534", textAlign: "center" },
  tipsTitle: { fontSize: 20, fontWeight: "700", color: "#14532d" },
  tip: { fontSize: 15, padding: 12, borderRadius: 10, backgroundColor: "#ffffff" },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

const plant = {
  name: "Monstera",
  nickname: "Monty",
  emoji: "🪴",
  species: "Monstera deliciosa",
  room: "Living room",
  water: "Weekly",
  sun: "Bright, indirect",
  height: "1.2 m",
  tips: [
    "Water when the top 5 cm of soil is dry",
    "Wipe the big leaves with a damp cloth",
    "Turn the pot a little every week",
    "Keep it away from cold drafts",
  ],
};

export default function App() {
  return (
    <View testID="profile" style={styles.screen}>
      <View testID="header" style={styles.header}>
        <Text testID="emoji" style={styles.emoji}>
          {plant.emoji}
        </Text>
        <Text testID="name" style={styles.name}>
          {plant.name}
        </Text>
        <Text testID="nickname" style={styles.nickname}>
          aka {plant.nickname}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 16, backgroundColor: "#f0fdf4" },
  header: { alignItems: "center", gap: 4 },
  emoji: { fontSize: 64 },
  name: { fontSize: 28, fontWeight: "700", color: "#14532d" },
  nickname: { fontSize: 16, color: "#4d7c0f" },
  card: { padding: 14, borderRadius: 12, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#bbf7d0" },
  cardLabel: { fontSize: 12, color: "#6b7280" },
  cardValue: { fontSize: 16, fontWeight: "600", color: "#14532d" },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 13, color: "#166534", textAlign: "center" },
  tipsTitle: { fontSize: 20, fontWeight: "700", color: "#14532d" },
  tip: { fontSize: 15, padding: 12, borderRadius: 10, backgroundColor: "#ffffff" },
});
=== tests
expr | The header shows the emoji, name and nickname | $$(tid("header") + " > *").length === 3 && text(tid("emoji")) === "🪴" && text(tid("name")) === "Monstera" && text(tid("nickname")) === "aka Monty"
expr | The name is styled at 28px | css(tid("name")).fontSize === "28px"
expr | The values come from the plant object | await (async () => { const old = { ...plant }; try { plant.name = "Fiddle Fig"; plant.nickname = "Figgy"; await render(App); return text(tid("name")) === "Fiddle Fig" && text(tid("nickname")) === "aka Figgy"; } finally { Object.assign(plant, old); } })()
nocode | Doesn't type the name in the JSX | />\s*(Monstera|aka Monty)\s*</
