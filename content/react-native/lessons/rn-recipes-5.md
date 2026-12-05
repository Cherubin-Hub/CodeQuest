---
title: Step 5: Recipe Notes
kind: theory_practice
xp: 15
---
=== theory
Last step: let cooks jot down a personal note ("add extra garlic!") in a pop-up sheet. Store notes in an **object keyed by recipe id**, so each recipe keeps its own note:

```jsx
const [notes, setNotes] = useState({});

setNotes({ ...notes, [recipeId]: "Use oat milk" });
notes[recipeId]; // "Use oat milk"
```

`[recipeId]:` is a computed key: it uses the variable's value as the property name. The sheet itself is a `Modal` with a `TextInput` and a `Save` button that stores the draft and closes the modal.
=== task
1. Import `Modal`, and add three state values: `notes` (starts `{}`), `noteOpen` (starts `false`) and `draft` (starts `""`).
2. Write `saveNote()`: store `draft` in `notes` under `selectedId`, clear `draft`, and close the modal.
3. On the detail screen, below the favorite button:
   - if the recipe has a note, show a `Text` with `testID="note"` reading `Note: ` followed by the note (e.g. `Note: Use oat milk`)
   - a `Pressable` with `testID="addNote"`, `style={styles.button}` and the text `Add note` (`style={styles.buttonText}`) that opens the modal
   - a `Modal` with `visible={noteOpen}`, `transparent` and `animationType="slide"`, containing a `View` with `style={styles.backdrop}`, and inside it a `View` with `testID="noteSheet"` and `style={styles.sheet}` holding a `TextInput` with `testID="noteInput"` (`value={draft}`, `onChangeText={setDraft}`, placeholder `Write a note`, `style={styles.input}`) and a `Pressable` with `testID="saveNote"` and the text `Save` that calls `saveNote`.
=== hint
`setNotes({ ...notes, [selectedId]: draft });` and `{notes[selected.id] ? <Text testID="note">Note: {notes[selected.id]}</Text> : null}`.
=== starter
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
  // Step 5: add notes, noteOpen and draft state, and a saveNote function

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
        {/* Step 5: show the note, an Add note button and the note Modal */}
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
=== solution
import { useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, Modal, StyleSheet } from "react-native";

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
  const [notes, setNotes] = useState({});
  const [noteOpen, setNoteOpen] = useState(false);
  const [draft, setDraft] = useState("");

  function toggleFavorite(id) {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((f) => f !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  }

  function saveNote() {
    setNotes({ ...notes, [selectedId]: draft });
    setDraft("");
    setNoteOpen(false);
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
        {notes[selected.id] ? <Text testID="note">Note: {notes[selected.id]}</Text> : null}
        <Pressable testID="addNote" style={styles.button} onPress={() => setNoteOpen(true)}>
          <Text style={styles.buttonText}>Add note</Text>
        </Pressable>
        <Modal visible={noteOpen} transparent animationType="slide">
          <View style={styles.backdrop}>
            <View testID="noteSheet" style={styles.sheet}>
              <TextInput
                testID="noteInput"
                style={styles.input}
                placeholder="Write a note"
                value={draft}
                onChangeText={setDraft}
              />
              <Pressable testID="saveNote" style={styles.button} onPress={saveNote}>
                <Text style={styles.buttonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
expr | Saving shows the note on the detail screen | (await press($$(tid("recipeCard"))[0]), await press(tid("addNote")), await type(tid("noteInput"), "Use oat milk"), await press(tid("saveNote")), text(tid("note")) === "Note: Use oat milk")
expr | Save closes the note sheet | (await press($$(tid("recipeCard"))[0]), await press(tid("addNote")), await type(tid("noteInput"), "Extra syrup"), await press(tid("saveNote")), !$(tid("noteSheet")) || css(tid("noteSheet")).pointerEvents === "none")
expr | No note is shown before saving one | (await press($$(tid("recipeCard"))[1]), $(tid("note")) === null && $(tid("noteSheet")) === null)
expr | Each recipe keeps its own note | (await press($$(tid("recipeCard"))[0]), await press(tid("addNote")), await type(tid("noteInput"), "Add lemon zest"), await press(tid("saveNote")), await press(tid("back")), await press($$(tid("recipeCard"))[2]), $(tid("note")) === null)
expr | The note is still there after going back | (await press($$(tid("recipeCard"))[0]), await press(tid("addNote")), await type(tid("noteInput"), "Add lemon zest"), await press(tid("saveNote")), await press(tid("back")), await press($$(tid("recipeCard"))[0]), text(tid("note")) === "Note: Add lemon zest")
