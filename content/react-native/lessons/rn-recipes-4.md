---
title: Step 4: Search
kind: theory_practice
xp: 15
---
=== theory
With a growing recipe box, a search bar helps. Keep the search text in state and **derive** the visible list from it on every render; there's no need to store the filtered list in state:

```jsx
const matches = songs.filter((s) =>
  s.title.toLowerCase().includes(query.toLowerCase())
);
```

Lowercasing both sides makes the search case-insensitive, so `soup` finds `Tomato Soup`. An empty query matches everything. Give the `FlatList` a `ListEmptyComponent` so users see a friendly message instead of a blank screen when nothing matches.
=== task
1. Import `TextInput` and add a state value `query` that starts as `""`.
2. Under the `Recipe Box` title, add a `TextInput` with `testID="search"`, `style={styles.input}`, the placeholder `Search recipes`, `value={query}` and `onChangeText={setQuery}`.
3. Create `matches`: the recipes whose name contains the query, ignoring upper/lower case. Pass it to the `FlatList` as `data`.
4. Add `ListEmptyComponent` to the `FlatList`: a `Text` with `testID="empty"` saying `No recipes found`.
=== hint
`const matches = recipes.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));`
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
  const [favorites, setFavorites] = useState([]);
  // Step 4: add query state and filter the recipes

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
      {/* Step 4: add the search TextInput, filter the data and add an empty message */}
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
=== solution
import { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, StyleSheet } from "react-native";

const recipes = [
  { id: "r1", name: "Fluffy Pancakes", emoji: "🥞", minutes: 20, about: "Whisk the batter, let it rest for 5 minutes, then cook on a hot pan." },
  { id: "r2", name: "Tomato Soup", emoji: "🍅", minutes: 35, about: "Roast tomatoes and garlic, then blend them with warm stock." },
  { id: "r3", name: "Veggie Tacos", emoji: "🌮", minutes: 25, about: "Fill warm tortillas with spiced beans, corn and fresh salsa." },
  { id: "r4", name: "Berry Smoothie", emoji: "🍓", minutes: 5, about: "Blend frozen berries, a banana and yogurt until smooth." },
];

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [query, setQuery] = useState("");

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

  const matches = recipes.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <View style={styles.screen}>
      <Text testID="title" style={styles.title}>Recipe Box</Text>
      <TextInput
        testID="search"
        style={styles.input}
        placeholder="Search recipes"
        value={query}
        onChangeText={setQuery}
      />
      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text testID="empty">No recipes found</Text>}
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
expr | Typing soup shows only Tomato Soup | (await type(tid("search"), "soup"), $$(tid("recipeCard")).length === 1 && text(tid("recipeName")) === "🍅 Tomato Soup")
expr | Search ignores upper and lower case | (await type(tid("search"), "BERRY"), $$(tid("recipeCard")).length === 1 && text(tid("recipeName")) === "🍓 Berry Smoothie")
expr | No match shows No recipes found | (await type(tid("search"), "lasagna"), $$(tid("recipeCard")).length === 0 && text(tid("empty")) === "No recipes found")
expr | All four show when the search is empty | $$(tid("recipeCard")).length === 4 && $(tid("empty")) === null && $(tid("search")).getAttribute("placeholder") === "Search recipes"
