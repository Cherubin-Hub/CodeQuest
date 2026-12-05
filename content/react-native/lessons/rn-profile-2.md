---
title: Step 2: Info Cards
kind: theory_practice
xp: 15
---
=== theory
Under the header we want small cards that each show a **label** and a **value**, like "Species: Monstera deliciosa". Instead of writing the same `View` + two `Text`s again and again, make one `InfoCard` component and feed it props:

```jsx
<InfoCard label="Species" value={plant.species} />
```

Every card now looks identical, and if you later restyle `styles.card`, all of them change at once. That's the payoff of components.
=== task
Create an `InfoCard` component (above `App`) that receives `label` and `value`. It returns a `View` with `testID="infoCard"` and `style={styles.card}` containing:

1. a `Text` with `testID="infoLabel"` and `style={styles.cardLabel}` showing the label
2. a `Text` with `testID="infoValue"` and `style={styles.cardValue}` showing the value

Below the header, render two cards:
- label `Species`, value `plant.species`
- label `Lives in`, value `plant.room`
=== hint
`function InfoCard({ label, value }) { ... }`, then `<InfoCard label="Lives in" value={plant.room} />` in `App`.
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

// Step 2: create the InfoCard component here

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
      {/* Step 2: add two InfoCards here */}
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

function InfoCard({ label, value }) {
  return (
    <View testID="infoCard" style={styles.card}>
      <Text testID="infoLabel" style={styles.cardLabel}>
        {label}
      </Text>
      <Text testID="infoValue" style={styles.cardValue}>
        {value}
      </Text>
    </View>
  );
}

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
      <InfoCard label="Species" value={plant.species} />
      <InfoCard label="Lives in" value={plant.room} />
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
expr | InfoCard shows any label and value | (await render(InfoCard, { label: "Pot", value: "Terracotta" }), text(tid("infoLabel")) === "Pot" && text(tid("infoValue")) === "Terracotta" && css(tid("infoCard")).backgroundColor === "rgb(255, 255, 255)")
expr | App shows the Species and Lives in cards | $$(tid("infoCard")).length === 2 && text($$(tid("infoCard"))[0]) === "SpeciesMonstera deliciosa" && text($$(tid("infoCard"))[1]) === "Lives inLiving room"
expr | The header is still there | text(tid("name")) === "Monstera" && text(tid("nickname")) === "aka Monty"
code | Reads the values from plant | /value=\{\s*plant\.species\s*\}/
