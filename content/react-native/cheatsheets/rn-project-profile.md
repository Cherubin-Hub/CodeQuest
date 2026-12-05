## Data in one object
```jsx
const plant = { name: "Monstera", emoji: "🪴", tips: ["Water weekly"] };

<Text>{plant.emoji} {plant.name}</Text>
```
The screen reads from the data, so changing the data changes the screen.

## A reusable card
```jsx
function InfoCard({ label, value }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardValue}>{value}</Text>
    </View>
  );
}
```

## Equal tiles in a row
```jsx
stats: { flexDirection: "row", gap: 8 },
stat: { flex: 1, alignItems: "center" },
```
| Style | Effect |
|---|---|
| `flexDirection: "row"` | Children side by side |
| `flex: 1` on each child | Equal share of the width |

## List from an array
```jsx
{plant.tips.map((tip) => (
  <Text key={tip}>• {tip}</Text>
))}
```

## Scrolling the whole screen
```jsx
<ScrollView contentContainerStyle={styles.screen}>
  {/* header, cards, stats, tips */}
</ScrollView>
```
