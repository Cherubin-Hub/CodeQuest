---
title: Step 2: Detail Screen
kind: theory_practice
xp: 15
---
=== theory
Tapping a card should open that recipe. Store the tapped recipe's **id** in state, then look the recipe up with `find`:

```jsx
const [selectedId, setSelectedId] = useState(null);
const selected = recipes.find((r) => r.id === selectedId);

if (selected) {
  return <View>{/* detail screen */}</View>;
}
```

When nothing is selected, `find` returns `undefined` and the list shows as before. Storing the id (not a copy of the object) is a good habit: the recipe data stays in one place.
=== task
1. Import `useState` and `Pressable`, and add a state value `selectedId` that starts as `null`.
2. Turn each card into a `Pressable` (keep `testID="recipeCard"` and `style={styles.card}`) that sets `selectedId` to the recipe's `id`.
3. Find the selected recipe with `recipes.find(...)`. When there is one, return a `View` with `testID="detail"` and `style={styles.screen}` instead of the list, containing:
   - a `Pressable` with `testID="back"` and a `Text` `‹ Back` (`style={styles.back}`) that sets `selectedId` back to `null`
   - a `Text` with `testID="detailName"` (`style={styles.title}`) showing the emoji, a space and the name
   - a `Text` with `testID="detailAbout"` showing the recipe's `about` text
=== hint
`onPress={() => setSelectedId(item.id)}` on each card, and `const selected = recipes.find((r) => r.id === selectedId);`.
=== starter
import { View, Text, FlatList, StyleSheet } from "react-native";

const recipes = [
  { id: "r1", name: "Fluffy Pancakes", emoji: "🥞", minutes: 20, about: "Whisk the batter, let it rest for 5 minutes, then cook on a hot pan." },
  { id: "r2", name: "Tomato Soup", emoji: "🍅", minutes: 35, about: "Roast tomatoes and garlic, then blend them with warm stock." },
  { id: "r3", name: "Veggie Tacos", emoji: "🌮", minutes: 25, about: "Fill warm tortillas with spiced beans, corn and fresh salsa." },
  { id: "r4", name: "Berry Smoothie", emoji: "🍓", minutes: 5, about: "Blend frozen berries, a banana and yogurt until smooth." },
];

export default function App() {
  // Step 2: add selectedId state and return a detail screen for the selected recipe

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
=== solution
import { useState } from "react";
import { View, Text, Pressable, FlatList, StyleSheet } from "react-native";

const recipes = [
  { id: "r1", name: "Fluffy Pancakes", emoji: "🥞", minutes: 20, about: "Whisk the batter, let it rest for 5 minutes, then cook on a hot pan." },
  { id: "r2", name: "Tomato Soup", emoji: "🍅", minutes: 35, about: "Roast tomatoes and garlic, then blend them with warm stock." },
  { id: "r3", name: "Veggie Tacos", emoji: "🌮", minutes: 25, about: "Fill warm tortillas with spiced beans, corn and fresh salsa." },
  { id: "r4", name: "Berry Smoothie", emoji: "🍓", minutes: 5, about: "Blend frozen berries, a banana and yogurt until smooth." },
];

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const selected = recipes.find((r) => r.id === selectedId);

  if (selected) {
    return (
      <View testID="detail" style={styles.screen}>
        <Pressable testID="back" onPress={() => setSelectedId(null)}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text testID="detailName" style={styles.title}>{selected.emoji} {selected.name}</Text>
        <Text testID="detailAbout">{selected.about}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text testID="title" style={styles.title}>Recipe Box</Text>
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable testID="recipeCard" style={styles.card} onPress={() => setSelectedId(item.id)}>
            <Text testID="recipeName" style={styles.cardName}>{item.emoji} {item.name}</Text>
            <Text testID="recipeTime">{item.minutes} min</Text>
          </Pressable>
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
expr | Tapping Tomato Soup opens its details | (await press($$(tid("recipeCard"))[1]), text(tid("detailName")) === "🍅 Tomato Soup" && text(tid("detailAbout")) === "Roast tomatoes and garlic, then blend them with warm stock.")
expr | Tapping another card shows that recipe | (await press($$(tid("recipeCard"))[3]), text(tid("detailName")) === "🍓 Berry Smoothie")
expr | The list is hidden on the detail screen | (await press($$(tid("recipeCard"))[0]), $(tid("detail")) !== null && $$(tid("recipeCard")).length === 0)
expr | Back returns to the list | (await press($$(tid("recipeCard"))[0]), await press(tid("back")), $(tid("detail")) === null && $$(tid("recipeCard")).length === 4)
