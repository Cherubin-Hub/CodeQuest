---
title: Step 1: Recipe List
kind: theory_practice
xp: 15
---
=== theory
Time to build a **Recipe Box** app! Over five steps you'll add a list of recipe cards, a detail screen, favorites, search and personal notes.

The data is ready: an array of recipes, each with an `id`, `name`, `emoji`, cooking time in `minutes` and a short `about` text. All the styles you'll need are already in the `StyleSheet` at the bottom.

First, show the recipes as cards in a `FlatList`:

```jsx
<FlatList
  data={recipes}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <Text>{item.name}</Text>}
/>
```
=== task
Below the `Recipe Box` title, add a `FlatList` with `data={recipes}` and a `keyExtractor` that returns each recipe's `id`.

Each item renders a card: a `View` with `testID="recipeCard"` and `style={styles.card}`, containing:
- a `Text` with `testID="recipeName"` and `style={styles.cardName}` showing the emoji, a space and the name (e.g. `🥞 Fluffy Pancakes`)
- a `Text` with `testID="recipeTime"` showing the minutes followed by ` min` (e.g. `20 min`)
=== hint
`renderItem={({ item }) => (<View testID="recipeCard" style={styles.card}>...</View>)}`
=== starter
import { View, Text, FlatList, StyleSheet } from "react-native";

const recipes = [
  { id: "r1", name: "Fluffy Pancakes", emoji: "🥞", minutes: 20, about: "Whisk the batter, let it rest for 5 minutes, then cook on a hot pan." },
  { id: "r2", name: "Tomato Soup", emoji: "🍅", minutes: 35, about: "Roast tomatoes and garlic, then blend them with warm stock." },
  { id: "r3", name: "Veggie Tacos", emoji: "🌮", minutes: 25, about: "Fill warm tortillas with spiced beans, corn and fresh salsa." },
  { id: "r4", name: "Berry Smoothie", emoji: "🍓", minutes: 5, about: "Blend frozen berries, a banana and yogurt until smooth." },
];

export default function App() {
  return (
    <View style={styles.screen}>
      <Text testID="title" style={styles.title}>Recipe Box</Text>
      {/* Step 1: render the recipes with a FlatList */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  card: { padding: 16, marginBottom: 10, borderRadius: 14, backgroundColor: "#fff7ed" },
  cardName: { fontSize: 18, fontWeight: "700" },
  heart: { color: "#e11d48", fontSize: 18 },
  back: { color: "#ea580c", fontWeight: "700" },
  button: { backgroundColor: "#ea580c", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#fdba74", borderRadius: 10, padding: 10 },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 12 },
});
=== solution
import { View, Text, FlatList, StyleSheet } from "react-native";

const recipes = [
  { id: "r1", name: "Fluffy Pancakes", emoji: "🥞", minutes: 20, about: "Whisk the batter, let it rest for 5 minutes, then cook on a hot pan." },
  { id: "r2", name: "Tomato Soup", emoji: "🍅", minutes: 35, about: "Roast tomatoes and garlic, then blend them with warm stock." },
  { id: "r3", name: "Veggie Tacos", emoji: "🌮", minutes: 25, about: "Fill warm tortillas with spiced beans, corn and fresh salsa." },
  { id: "r4", name: "Berry Smoothie", emoji: "🍓", minutes: 5, about: "Blend frozen berries, a banana and yogurt until smooth." },
];

export default function App() {
  return (
    <View style={styles.screen}>
      <Text testID="title" style={styles.title}>Recipe Box</Text>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View testID="recipeCard" style={styles.card}>
            <Text testID="recipeName" style={styles.cardName}>{item.emoji} {item.name}</Text>
            <Text testID="recipeTime">{item.minutes} min</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  card: { padding: 16, marginBottom: 10, borderRadius: 14, backgroundColor: "#fff7ed" },
  cardName: { fontSize: 18, fontWeight: "700" },
  heart: { color: "#e11d48", fontSize: 18 },
  back: { color: "#ea580c", fontWeight: "700" },
  button: { backgroundColor: "#ea580c", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#fdba74", borderRadius: 10, padding: 10 },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 12 },
});
=== tests
code | Uses a FlatList with a keyExtractor | /<FlatList\b[\s\S]*keyExtractor=/
expr | Shows four recipe cards | $$(tid("recipeCard")).length === 4
expr | Cards show emoji and name | text($$(tid("recipeName"))[0]) === "🥞 Fluffy Pancakes" && text($$(tid("recipeName"))[3]) === "🍓 Berry Smoothie"
expr | Cards show the cooking time | text($$(tid("recipeTime"))[1]) === "35 min" && text($$(tid("recipeTime"))[3]) === "5 min"
