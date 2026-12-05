---
title: Step 4: Care Tips List
kind: theory_practice
xp: 15
---
=== theory
Last piece: the care tips. They're an array in `plant.tips`, so render them with `map`, giving each one a `key`:

```jsx
{plant.tips.map((tip) => (
  <Text key={tip}>• {tip}</Text>
))}
```

With the header, cards, stats and tips, the screen is getting taller than a phone. Turn the root `View` into a `ScrollView` so the whole profile can scroll. Move its style to `contentContainerStyle`, because padding and gap belong to the inner content. Then scroll the Preview to admire your finished plant profile! 🌿
=== task
1. Change the root `View` (`testID="profile"`) into a `ScrollView` with the same testID and `contentContainerStyle={styles.screen}` (instead of `style`). Import `ScrollView`.
2. Below the stats row, add a `Text` with `testID="tipsTitle"` and `style={styles.tipsTitle}` that says `Care tips`.
3. Below that, render every item of `plant.tips` with `map` as a `Text` with `testID="tip"`, `style={styles.tip}` and `key={tip}`, showing `• ` followed by the tip (for example `• Turn the pot a little every week`).
=== hint
Replace both `<View testID="profile" ...>` and its closing `</View>` with `ScrollView`. The tip text is `• {tip}`.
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
  // Step 4: make the root a ScrollView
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
      {/* Step 4: add the Care tips title and the list of tips here */}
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
=== solution
import { View, Text, ScrollView, StyleSheet } from "react-native";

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
    <ScrollView testID="profile" contentContainerStyle={styles.screen}>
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
      <Text testID="tipsTitle" style={styles.tipsTitle}>
        Care tips
      </Text>
      {plant.tips.map((tip) => (
        <Text key={tip} testID="tip" style={styles.tip}>
          • {tip}
        </Text>
      ))}
    </ScrollView>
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
code | The profile is a ScrollView with contentContainerStyle | /<ScrollView[^>]*contentContainerStyle=\{styles\.screen\}/
expr | Shows the Care tips title and four tips inside the profile | text(tid("tipsTitle")) === "Care tips" && $$(tid("profile") + " " + tid("tip")).length === 4
expr | Each tip starts with a bullet | text($$(tid("tip"))[2]) === "• Turn the pot a little every week"
expr | The tips come from plant.tips with map | await (async () => { const old = plant.tips; try { plant.tips = ["Mist the leaves", "Repot in spring"]; await render(App); return $$(tid("tip")).map(t => text(t)).join("|") === "• Mist the leaves|• Repot in spring"; } finally { plant.tips = old; } })()
