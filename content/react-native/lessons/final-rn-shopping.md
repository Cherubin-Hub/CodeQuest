---
title: Final: Shopping List
kind: mastery
xp: 40
gems: 10
---
=== theory
Time to show what you've learned! Build a complete shopping list screen from scratch: text input, a list in state, pressing rows to check them off, a derived counter and a cleanup button. Plan your state first, then build the screen piece by piece and test it in the Preview as you go. 🛒
=== task
Build the shopping list in `App`. Each item is an object like `{ id, name, done }` kept in a state array that starts empty.

1. A `TextInput` with `testID="itemInput"` (placeholder `Add an item`) and a `Pressable` with `testID="addItem"` and the text `Add`. Pressing `Add` adds a new item (not done) with the trimmed input text to the **end** of the list and clears the input. If the input is empty or only spaces, nothing is added.
2. A `FlatList` of the items. Each row is a `Pressable` with `testID="item"`. Its `Text` shows the name, prefixed with `✓ ` when the item is done (e.g. `Milk`, then `✓ Milk`). Pressing a row toggles its `done` value.
3. A `Text` with `testID="count"` showing how many items are done out of the total: `0 of 0 checked`, `1 of 3 checked`, ...
4. A `Pressable` with `testID="clearDone"` and the text `Clear checked` that removes every done item.

Give each item a unique `id` (for example from a `nextId` counter kept in state) and use it in `keyExtractor`.
=== hint
Toggle with `items.map((it) => (it.id === id ? { ...it, done: !it.done } : it))`, clear with `items.filter((it) => !it.done)`, count with `items.filter((it) => it.done).length`.
=== starter
import { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";

export default function App() {
  // Your shopping list goes here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🛒 Shopping List</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";

export default function App() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");
  const [nextId, setNextId] = useState(1);

  function addItem() {
    const name = text.trim();
    if (!name) return;
    setItems([...items, { id: String(nextId), name, done: false }]);
    setNextId(nextId + 1);
    setText("");
  }

  function toggleItem(id) {
    setItems(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  }

  function clearDone() {
    setItems(items.filter((it) => !it.done));
  }

  const doneCount = items.filter((it) => it.done).length;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🛒 Shopping List</Text>
      <View style={styles.row}>
        <TextInput
          testID="itemInput"
          style={styles.input}
          placeholder="Add an item"
          value={text}
          onChangeText={setText}
        />
        <Pressable testID="addItem" style={styles.button} onPress={addItem}>
          <Text style={styles.buttonText}>Add</Text>
        </Pressable>
      </View>
      <Text testID="count" style={styles.count}>{doneCount} of {items.length} checked</Text>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable testID="item" style={styles.item} onPress={() => toggleItem(item.id)}>
            <Text style={item.done && styles.done}>{item.done ? "✓ " : ""}{item.name}</Text>
          </Pressable>
        )}
      />
      <Pressable testID="clearDone" style={styles.clear} onPress={clearDone}>
        <Text style={styles.clearText}>Clear checked</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 26, fontWeight: "700" },
  row: { flexDirection: "row", gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", borderRadius: 10, padding: 10 },
  button: { backgroundColor: "#16a34a", paddingHorizontal: 16, justifyContent: "center", borderRadius: 10 },
  buttonText: { color: "white", fontWeight: "700" },
  count: { color: "#6b7280" },
  item: { padding: 14, marginBottom: 8, borderRadius: 10, backgroundColor: "#f0fdf4" },
  done: { color: "#9ca3af", textDecorationLine: "line-through" },
  clear: { alignItems: "center", padding: 12 },
  clearText: { color: "#dc2626", fontWeight: "700" },
});
=== tests
expr | Adding two items lists them in order and clears the input | (await type(tid("itemInput"), "Milk"), await press(tid("addItem")), await type(tid("itemInput"), "Eggs"), await press(tid("addItem")), $$(tid("item")).map((el) => text(el)).join(",") === "Milk,Eggs" && $(tid("itemInput")).value === "" && text(tid("count")) === "0 of 2 checked")
expr | Empty or blank input adds nothing | (await press(tid("addItem")), await type(tid("itemInput"), "   "), await press(tid("addItem")), $$(tid("item")).length === 0 && text(tid("count")) === "0 of 0 checked")
expr | Pressing a row checks it off and updates the count | (await type(tid("itemInput"), "Bread"), await press(tid("addItem")), await type(tid("itemInput"), "Apples"), await press(tid("addItem")), await press($$(tid("item"))[1]), text($$(tid("item"))[1]) === "✓ Apples" && text($$(tid("item"))[0]) === "Bread" && text(tid("count")) === "1 of 2 checked")
expr | Pressing a checked row unchecks it | (await type(tid("itemInput"), "Tea"), await press(tid("addItem")), await press(tid("item")), await press(tid("item")), text(tid("item")) === "Tea" && text(tid("count")) === "0 of 1 checked")
expr | Clear checked removes only done items | (await type(tid("itemInput"), "Rice"), await press(tid("addItem")), await type(tid("itemInput"), "Beans"), await press(tid("addItem")), await press($$(tid("item"))[0]), await press(tid("clearDone")), $$(tid("item")).map((el) => text(el)).join(",") === "Beans" && text(tid("count")) === "0 of 1 checked")
