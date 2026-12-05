---
title: Mastery Challenge
kind: mastery
---
=== theory
Lists are the heart of most mobile apps. This challenge mixes a `FlatList`, its extra slots, a search input and row selection into one space-mission picker 🚀. Build it piece by piece and keep an eye on the **Preview**.
=== task
Build a mission picker from the `MISSIONS` array:

1. A controlled `TextInput` `testID="search"` (placeholder `Search missions`). Show only missions whose name includes the search text, ignoring upper/lower case.
2. A `FlatList` of the filtered missions with `keyExtractor` returning the id. Each row is a `Pressable` `testID="mission"` showing the name and, after ` · `, the crew count with ` crew`, e.g. `Luna Base · 4 crew`.
3. `ListHeaderComponent`: a `Text` `testID="resultCount"` showing the number of matches, e.g. `3 missions`.
4. `ListEmptyComponent`: a `Text` `testID="noResults"` reading `No missions found 🛰️`.
5. Pressing a row selects it (store its id). The selected row uses `[styles.row, styles.selected]`. `Text` `testID="chosen"` shows `Chosen: ` plus the mission name, or `Chosen: none`.
=== hint
`const shown = MISSIONS.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));` then `data={shown}` and `{shown.length} missions` in the header.
=== starter
import { View, Text, StyleSheet } from "react-native";

const MISSIONS = [
  { id: "m1", name: "Luna Base", crew: 4 },
  { id: "m2", name: "Mars Relay", crew: 6 },
  { id: "m3", name: "Europa Dive", crew: 3 },
  { id: "m4", name: "Lunar Rover Test", crew: 2 },
];

export default function App() {
  // Your state, filtering and FlatList here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🚀 Pick a mission</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 10, backgroundColor: "#0f172a" },
  title: { fontSize: 22, fontWeight: "700", color: "white" },
  input: { backgroundColor: "white", borderRadius: 8, padding: 10 },
  count: { color: "#94a3b8", marginBottom: 6 },
  row: { padding: 14, borderRadius: 10, marginBottom: 6, backgroundColor: "#1e293b" },
  selected: { backgroundColor: "#4338ca" },
  rowText: { color: "white", fontSize: 16 },
  empty: { color: "#94a3b8", textAlign: "center", marginTop: 20 },
  chosen: { color: "#fbbf24", fontSize: 16, fontWeight: "600" },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from "react-native";

const MISSIONS = [
  { id: "m1", name: "Luna Base", crew: 4 },
  { id: "m2", name: "Mars Relay", crew: 6 },
  { id: "m3", name: "Europa Dive", crew: 3 },
  { id: "m4", name: "Lunar Rover Test", crew: 2 },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const shown = MISSIONS.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));
  const chosen = MISSIONS.find((m) => m.id === selectedId);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🚀 Pick a mission</Text>
      <TextInput
        testID="search"
        style={styles.input}
        placeholder="Search missions"
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<Text testID="resultCount" style={styles.count}>{shown.length} missions</Text>}
        ListEmptyComponent={<Text testID="noResults" style={styles.empty}>No missions found 🛰️</Text>}
        renderItem={({ item }) => (
          <Pressable
            testID="mission"
            style={[styles.row, item.id === selectedId && styles.selected]}
            onPress={() => setSelectedId(item.id)}
          >
            <Text style={styles.rowText}>{item.name} · {item.crew} crew</Text>
          </Pressable>
        )}
      />
      <Text testID="chosen" style={styles.chosen}>Chosen: {chosen ? chosen.name : "none"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, gap: 10, backgroundColor: "#0f172a" },
  title: { fontSize: 22, fontWeight: "700", color: "white" },
  input: { backgroundColor: "white", borderRadius: 8, padding: 10 },
  count: { color: "#94a3b8", marginBottom: 6 },
  row: { padding: 14, borderRadius: 10, marginBottom: 6, backgroundColor: "#1e293b" },
  selected: { backgroundColor: "#4338ca" },
  rowText: { color: "white", fontSize: 16 },
  empty: { color: "#94a3b8", textAlign: "center", marginTop: 20 },
  chosen: { color: "#fbbf24", fontSize: 16, fontWeight: "600" },
});
=== tests
expr | All four missions show at first | $$(tid("mission")).length === 4 && text(tid("resultCount")) === "4 missions" && text($$(tid("mission"))[0]) === "Luna Base · 4 crew" && text(tid("chosen")) === "Chosen: none"
expr | Search filters ignoring case | (await type(tid("search"), "LUN"), $$(tid("mission")).length === 2 && text(tid("resultCount")) === "2 missions" && text($$(tid("mission"))[1]) === "Lunar Rover Test · 2 crew")
expr | No matches shows the empty message | (await type(tid("search"), "Pluto"), $$(tid("mission")).length === 0 && text(tid("noResults")) === "No missions found 🛰️")
expr | Pressing a mission selects and highlights it | (await press($$(tid("mission"))[2]), text(tid("chosen")) === "Chosen: Europa Dive" && css($$(tid("mission"))[2]).backgroundColor === "rgb(67, 56, 202)" && css($$(tid("mission"))[0]).backgroundColor === "rgb(30, 41, 59)")
code | Uses FlatList | /<FlatList\b/
