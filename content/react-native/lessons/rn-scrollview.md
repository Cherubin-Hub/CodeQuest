---
title: Scrolling with ScrollView
kind: theory_practice
---
=== theory
On the web, a long page scrolls by itself. In React Native it **doesn't**: a `View` that's taller than the screen just gets cut off. To let content scroll, put it inside a `ScrollView`:

```jsx
<ScrollView contentContainerStyle={styles.list}>
  <Text>Mon: Leg day 🦵</Text>
  <Text>Tue: Rest 😴</Text>
  {/* ...many more rows */}
</ScrollView>
```

- `style` styles the scrolling window itself (its size, background).
- `contentContainerStyle` styles the **inner** content: padding and gap between items go here.

Add `horizontal` and the content lines up in a row that scrolls sideways, which is perfect for photo strips or category chips:

```jsx
<ScrollView horizontal contentContainerStyle={styles.strip}>
```

Try scrolling both lists in the Preview once you're done.
=== task
This travel itinerary is too long for the screen. Make two changes:

1. Replace the outer `View` (`testID="itinerary"`) with a `ScrollView`, keep `testID="itinerary"`, and give it `contentContainerStyle={styles.list}` instead of `style`.
2. Replace the photo `View` (`testID="photos"`) with a `ScrollView` that has the `horizontal` prop. Keep its testID and use `contentContainerStyle={styles.strip}`.

Import `ScrollView` from `"react-native"`.
=== hint
`<ScrollView testID="photos" horizontal contentContainerStyle={styles.strip}>`. Don't forget the closing tags.
=== starter
import { View, Text, StyleSheet } from "react-native";

const days = [
  "Day 1: Land in Lisbon ✈️",
  "Day 2: Tram 28 and pastries 🥐",
  "Day 3: Train to Porto 🚆",
  "Day 4: River cruise ⛴️",
  "Day 5: Hike in Gerês 🥾",
  "Day 6: Beach day in Nazaré 🌊",
  "Day 7: Sintra palaces 🏰",
  "Day 8: Fly home 🏠",
];

export default function App() {
  return (
    <View testID="itinerary" style={styles.list}>
      <Text style={styles.title}>Portugal Trip</Text>
      <View testID="photos" style={styles.strip}>
        <Text style={styles.photo}>🏖️</Text>
        <Text style={styles.photo}>🌉</Text>
        <Text style={styles.photo}>🍷</Text>
        <Text style={styles.photo}>🌄</Text>
        <Text style={styles.photo}>⛪</Text>
      </View>
      {days.map((day) => (
        <Text key={day} testID="day" style={styles.day}>
          {day}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  strip: { gap: 8 },
  photo: { fontSize: 48, padding: 12, borderRadius: 12, backgroundColor: "#e0f2fe" },
  day: { fontSize: 16, padding: 16, borderRadius: 10, backgroundColor: "#f1f5f9" },
});
=== solution
import { View, Text, ScrollView, StyleSheet } from "react-native";

const days = [
  "Day 1: Land in Lisbon ✈️",
  "Day 2: Tram 28 and pastries 🥐",
  "Day 3: Train to Porto 🚆",
  "Day 4: River cruise ⛴️",
  "Day 5: Hike in Gerês 🥾",
  "Day 6: Beach day in Nazaré 🌊",
  "Day 7: Sintra palaces 🏰",
  "Day 8: Fly home 🏠",
];

export default function App() {
  return (
    <ScrollView testID="itinerary" contentContainerStyle={styles.list}>
      <Text style={styles.title}>Portugal Trip</Text>
      <ScrollView testID="photos" horizontal contentContainerStyle={styles.strip}>
        <Text style={styles.photo}>🏖️</Text>
        <Text style={styles.photo}>🌉</Text>
        <Text style={styles.photo}>🍷</Text>
        <Text style={styles.photo}>🌄</Text>
        <Text style={styles.photo}>⛪</Text>
      </ScrollView>
      {days.map((day) => (
        <Text key={day} testID="day" style={styles.day}>
          {day}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: "700" },
  strip: { gap: 8 },
  photo: { fontSize: 48, padding: 12, borderRadius: 12, backgroundColor: "#e0f2fe" },
  day: { fontSize: 16, padding: 16, borderRadius: 10, backgroundColor: "#f1f5f9" },
});
=== tests
code | Uses ScrollView | /<ScrollView\b/
expr | All 8 days are inside the itinerary | $$(tid("itinerary") + " " + tid("day")).length === 8
code | The itinerary uses contentContainerStyle={styles.list} | /<ScrollView[^>]*testID="itinerary"[^>]*contentContainerStyle=\{styles\.list\}|<ScrollView[^>]*contentContainerStyle=\{styles\.list\}[^>]*testID="itinerary"/
expr | The photo strip scrolls sideways | css($(tid("photos")).firstElementChild).flexDirection === "row"
code | The photo strip is a horizontal ScrollView | /<ScrollView[^>]*\bhorizontal\b[^>]*>/
