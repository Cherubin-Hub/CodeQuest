---
title: Step 3: Favorites
kind: theory_practice
xp: 15
---
=== theory
Let cooks mark their favorite recipes. Keep an **array of favorite ids** in state. Toggling means: remove the id if it's there, otherwise add it, always creating a new array:

```jsx
const [saved, setSaved] = useState([]);

function toggleSaved(id) {
  if (saved.includes(id)) {
    setSaved(saved.filter((s) => s !== id));
  } else {
    setSaved([...saved, id]);
  }
}
```

Because the state lives in `App`, both screens can read it: the detail screen shows the button, and the list shows a heart.
=== task
1. Add a state value `favorites` that starts as an empty array, and a function `toggleFavorite(id)` that adds or removes an id.
2. On the detail screen, below the about text, add a `Pressable` with `testID="favorite"` and `style={styles.button}`. Its `Text` (`style={styles.buttonText}`) reads `♡ Favorite` when the recipe is not a favorite and `♥ Favorited` when it is. Pressing it calls `toggleFavorite` with the recipe's id.
3. On each list card, after the time, show a `Text` with `testID="heart"` and `style={styles.heart}` containing `♥`, but only for favorite recipes.
=== hint
`favorites.includes(selected.id) ? "♥ Favorited" : "♡ Favorite"` for the label, and `{favorites.includes(item.id) && <Text testID="heart" ...>♥</Text>}` on the card.
=== starter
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
  // Step 3: add favorites state and a toggleFavorite function
  const selected = recipes.find((r) => r.id === selectedId);

  if (selected) {
    return (
      <View testID="detail" style={styles.screen}>
        <Pressable testID="back" onPress={() => setSelectedId(null)}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text testID="detailName" style={styles.title}>{selected.emoji} {selected.name}</Text>
        <Text testID="detailAbout">{selected.about}</Text>
        {/* Step 3: add the favorite button here */}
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
            {/* Step 3: show a heart for favorites */}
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
  const [favorites, setFavorites] = useState([]);

  function toggleFavorite(id) {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((f) => f !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  }

  const selected = recipes.find((r) => r.id === selectedId);

  if (selected) {
    return (
      <View testID="detail" style={styles.screen}>
        <Pressable testID="back" onPress={() => setSelectedId(null)}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text testID="detailName" style={styles.title}>{selected.emoji} {selected.name}</Text>
        <Text testID="detailAbout">{selected.about}</Text>
        <Pressable testID="favorite" style={styles.button} onPress={() => toggleFavorite(selected.id)}>
          <Text style={styles.buttonText}>{favorites.includes(selected.id) ? "♥ Favorited" : "♡ Favorite"}</Text>
        </Pressable>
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
            {favorites.includes(item.id) && <Text testID="heart" style={styles.heart}>♥</Text>}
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
expr | The button starts as ♡ Favorite | (await press($$(tid("recipeCard"))[0]), text(tid("favorite")) === "♡ Favorite")
expr | Pressing it shows ♥ Favorited | (await press($$(tid("recipeCard"))[0]), await press(tid("favorite")), text(tid("favorite")) === "♥ Favorited")
expr | Pressing again removes the favorite | (await press($$(tid("recipeCard"))[0]), await press(tid("favorite")), await press(tid("favorite")), text(tid("favorite")) === "♡ Favorite")
expr | Only favorite cards show a heart | (await press($$(tid("recipeCard"))[2]), await press(tid("favorite")), await press(tid("back")), $$(tid("heart")).length === 1 && text($$(tid("recipeCard"))[2]).includes("♥") && !text($$(tid("recipeCard"))[0]).includes("♥"))
