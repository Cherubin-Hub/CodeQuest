---
title: Step 3: The Stats Row
kind: theory_practice
xp: 15
---
=== theory
Now a row of three quick stats: water 💧, sun ☀️ and height 📏. This is a job for flexbox:

```jsx
stats: { flexDirection: "row", gap: 8 },
stat: { flex: 1, alignItems: "center" },
```

Remember that React Native stacks children in a **column** by default, so the row needs `flexDirection: "row"`. Giving every stat `flex: 1` splits the width into three equal boxes, however long their text is. Check the Preview: the three tiles should sit side by side, all the same width.
=== task
1. Create a `Stat` component that receives `icon` and `value`. It returns a `View` with `testID="stat"` and `style={styles.stat}` containing a `Text` with `style={styles.statIcon}` showing the icon, then a `Text` with `testID="statValue"` and `style={styles.statValue}` showing the value.
2. Below the info cards, add a `View` with `testID="stats"` and `style={styles.stats}` holding three `Stat`s, in order: icon `💧` with `plant.water`, icon `☀️` with `plant.sun`, icon `📏` with `plant.height`.
3. Add two styles to the StyleSheet: `stats` with `flexDirection: "row"` and `gap: 8`, and `stat` with `flex: 1`, `alignItems: "center"`, `padding: 12`, `borderRadius: 12` and `backgroundColor: "#dcfce7"`.
=== hint
`<Stat icon="💧" value={plant.water} />`. The styles go inside `StyleSheet.create({ ... })` next to the others.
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

// Step 3: create the Stat component here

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
      {/* Step 3: add the stats row here */}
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
  // Step 3: add the stats and stat styles here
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

function Stat({ icon, value }) {
  return (
    <View testID="stat" style={styles.stat}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text testID="statValue" style={styles.statValue}>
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
      <View testID="stats" style={styles.stats}>
        <Stat icon="💧" value={plant.water} />
        <Stat icon="☀️" value={plant.sun} />
        <Stat icon="📏" value={plant.height} />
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
  stats: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, alignItems: "center", padding: 12, borderRadius: 12, backgroundColor: "#dcfce7" },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 13, color: "#166534", textAlign: "center" },
  tipsTitle: { fontSize: 20, fontWeight: "700", color: "#14532d" },
  tip: { fontSize: 15, padding: 12, borderRadius: 10, backgroundColor: "#ffffff" },
});
=== tests
expr | The stats row holds three stats in order | $$(tid("stats") + " " + tid("stat")).length === 3 && $$(tid("statValue")).map(s => text(s)).join("|") === "Weekly|Bright, indirect|1.2 m"
expr | The stats sit side by side | css(tid("stats")).flexDirection === "row"
expr | Each stat takes an equal share with flex: 1 | styles.stat.flex === 1 && css($$(tid("stat"))[2]).flexGrow === "1" && css(tid("stat")).backgroundColor === "rgb(220, 252, 231)"
expr | Stat shows any icon and value | (await render(Stat, { icon: "🌡️", value: "18–27°C" }), text(tid("stat")) === "🌡️18–27°C" && text(tid("statValue")) === "18–27°C")
