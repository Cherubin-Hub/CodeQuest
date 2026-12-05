---
title: FlatList
kind: theory_practice
---
=== theory
A `ScrollView` draws **every** row at once. With 1,000 contacts that's slow and eats memory. `FlatList` only draws the rows near the screen and recycles them as you scroll, so it's the go-to for long or growing lists.

```jsx
const pets = [
  { id: "1", name: "Biscuit", kind: "🐶" },
  { id: "2", name: "Noodle", kind: "🐍" },
];

<FlatList
  data={pets}
  keyExtractor={(pet) => pet.id}
  renderItem={({ item }) => (
    <Text>{item.kind} {item.name}</Text>
  )}
/>
```

- `data`: the array.
- `renderItem`: a function that draws one row. It receives an object, and the row's data is in **`item`** (that's why we destructure `({ item })`). There's also `index`.
- `keyExtractor`: returns a unique string key for each item, replacing the `key` you wrote by hand with `map`.

`FlatList` scrolls by itself, so don't put it inside a `ScrollView`.
=== task
Show a weather forecast with a `FlatList`:

1. Render a `FlatList` with `testID="forecastList"` and `data={forecast}`.
2. Use `keyExtractor` to return each day's `day` (it's unique).
3. `renderItem` draws a `View` `testID="dayRow"` containing a `Text` `testID="dayName"` with the day and a `Text` `testID="temp"` with the icon, a space and the temperature plus `°`, e.g. `☀️ 24°`.
=== hint
`renderItem={({ item }) => (<View testID="dayRow">...<Text testID="temp">{item.icon} {item.temp}°</Text></View>)}`
=== starter
import { View, Text, FlatList, StyleSheet } from "react-native";

const forecast = [
  { day: "Mon", icon: "☀️", temp: 24 },
  { day: "Tue", icon: "⛅", temp: 21 },
  { day: "Wed", icon: "🌧️", temp: 17 },
  { day: "Thu", icon: "⛈️", temp: 15 },
  { day: "Fri", icon: "🌤️", temp: 20 },
];

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>5-day forecast</Text>
      {/* Add the FlatList here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: "#e0f2fe" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "white", padding: 14, borderRadius: 10, marginBottom: 8 },
  day: { fontSize: 16, fontWeight: "600" },
  temp: { fontSize: 16 },
});
=== solution
import { View, Text, FlatList, StyleSheet } from "react-native";

const forecast = [
  { day: "Mon", icon: "☀️", temp: 24 },
  { day: "Tue", icon: "⛅", temp: 21 },
  { day: "Wed", icon: "🌧️", temp: 17 },
  { day: "Thu", icon: "⛈️", temp: 15 },
  { day: "Fri", icon: "🌤️", temp: 20 },
];

export default function App() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>5-day forecast</Text>
      <FlatList
        testID="forecastList"
        data={forecast}
        keyExtractor={(item) => item.day}
        renderItem={({ item }) => (
          <View testID="dayRow" style={styles.row}>
            <Text testID="dayName" style={styles.day}>{item.day}</Text>
            <Text testID="temp" style={styles.temp}>{item.icon} {item.temp}°</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: "#e0f2fe" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "white", padding: 14, borderRadius: 10, marginBottom: 8 },
  day: { fontSize: 16, fontWeight: "600" },
  temp: { fontSize: 16 },
});
=== tests
expr | Five day rows are shown | $$(tid("dayRow")).length === 5
expr | Rows show day and temperature | text($$(tid("dayName"))[0]) === "Mon" && text($$(tid("temp"))[0]) === "☀️ 24°" && text($$(tid("dayName"))[2]) === "Wed" && text($$(tid("temp"))[2]) === "🌧️ 17°"
expr | The list has the forecastList testID | $(tid("forecastList")) !== null
code | Uses FlatList | /<FlatList\b/
code | Uses keyExtractor | /keyExtractor=\{/
