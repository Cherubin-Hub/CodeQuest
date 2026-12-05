---
title: Opening a Detail Screen
kind: theory_practice
---
=== theory
A very common mobile pattern: tap a row in a list and a **detail screen** opens for *that* item. Instead of a screen name, store **which item** was tapped. `null` means "no item chosen, show the list":

```jsx
const [selected, setSelected] = useState(null);

if (selected) {
  return (
    <View>
      <Pressable onPress={() => setSelected(null)}>
        <Text>‹ Back</Text>
      </Pressable>
      <Text>{selected.title}</Text>
    </View>
  );
}

return (
  <View>
    {podcasts.map((p) => (
      <Pressable key={p.id} onPress={() => setSelected(p)}>
        <Text>{p.title}</Text>
      </Pressable>
    ))}
  </View>
);
```

Each row's `onPress` passes its own item to the setter, so the detail screen receives the right data. Setting the state back to `null` is your "back" button. Navigation libraries do the same thing by passing **params** to the next screen.
=== task
Finish this travel app.

1. Add a state value `selected` that starts as `null`.
2. Each trip row (`testID="tripRow"`) should set `selected` to its trip when pressed.
3. When a trip is selected, return a detail screen `View` with `testID="detail"` instead of the list. It contains:
   - a `Pressable` with `testID="back"` and the text `‹ Back` that sets `selected` back to `null`
   - a `Text` with `testID="detailCity"` showing the trip's `emoji`, a space and its `city` (e.g. `🗼 Paris`)
   - a `Text` with `testID="detailDays"` showing the number of days followed by ` days` (e.g. `4 days`)
=== hint
`onPress={() => setSelected(trip)}` on each row, then `if (selected) { return (...); }` above the list's `return`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const trips = [
  { id: "t1", city: "Paris", emoji: "🗼", days: 4 },
  { id: "t2", city: "Kyoto", emoji: "⛩️", days: 7 },
  { id: "t3", city: "Reykjavik", emoji: "🌋", days: 3 },
];

export default function App() {
  // Add the selected state here

  // If a trip is selected, return the detail screen here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My Trips</Text>
      {trips.map((trip) => (
        <Pressable key={trip.id} testID="tripRow" style={styles.row}>
          <Text>{trip.emoji} {trip.city}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 10 },
  title: { fontSize: 24, fontWeight: "700" },
  row: { padding: 14, borderRadius: 10, backgroundColor: "#e0f2fe" },
  back: { color: "#0284c7", fontWeight: "700" },
  big: { fontSize: 28, fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

const trips = [
  { id: "t1", city: "Paris", emoji: "🗼", days: 4 },
  { id: "t2", city: "Kyoto", emoji: "⛩️", days: 7 },
  { id: "t3", city: "Reykjavik", emoji: "🌋", days: 3 },
];

export default function App() {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return (
      <View testID="detail" style={styles.screen}>
        <Pressable testID="back" onPress={() => setSelected(null)}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text testID="detailCity" style={styles.big}>{selected.emoji} {selected.city}</Text>
        <Text testID="detailDays">{selected.days} days</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My Trips</Text>
      {trips.map((trip) => (
        <Pressable key={trip.id} testID="tripRow" style={styles.row} onPress={() => setSelected(trip)}>
          <Text>{trip.emoji} {trip.city}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 10 },
  title: { fontSize: 24, fontWeight: "700" },
  row: { padding: 14, borderRadius: 10, backgroundColor: "#e0f2fe" },
  back: { color: "#0284c7", fontWeight: "700" },
  big: { fontSize: 28, fontWeight: "700" },
});
=== tests
expr | Tapping Kyoto opens its detail screen | (await press($$(tid("tripRow"))[1]), text(tid("detailCity")) === "⛩️ Kyoto" && text(tid("detailDays")) === "7 days")
expr | Tapping Reykjavik shows its own data | (await press($$(tid("tripRow"))[2]), text(tid("detailCity")) === "🌋 Reykjavik" && text(tid("detailDays")) === "3 days")
expr | The list is hidden on the detail screen | (await press($$(tid("tripRow"))[0]), $(tid("detail")) !== null && $$(tid("tripRow")).length === 0)
expr | Back returns to the list | (await press($$(tid("tripRow"))[0]), await press(tid("back")), $(tid("detail")) === null && $$(tid("tripRow")).length === 3)
