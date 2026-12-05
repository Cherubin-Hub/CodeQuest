---
title: Lists with map
kind: theory_practice
---
=== theory
You already know `array.map()` from React. It works the same in React Native: turn each item into a component, and give each one a unique `key`.

```jsx
const planets = [
  { id: "p1", name: "Mercury", moons: 0 },
  { id: "p2", name: "Mars", moons: 2 },
  { id: "p3", name: "Jupiter", moons: 95 },
];

<ScrollView>
  {planets.map((planet) => (
    <View key={planet.id} style={styles.row}>
      <Text>🪐 {planet.name}</Text>
      <Text>{planet.moons} moons</Text>
    </View>
  ))}
</ScrollView>
```

Two RN details:
- Wrap the list in a `ScrollView`, or rows that go past the bottom of the phone screen are simply cut off (a `View` never scrolls).
- Use a stable `id` for the `key`, not the index, so React can tell rows apart when the list changes.

`map` + `ScrollView` is perfect for short lists. In the next lesson you'll meet `FlatList` for long ones.
=== task
Finish the `PlaylistScreen` component. It receives a `songs` prop (an array of `{ id, title, artist }`):

1. Inside the `ScrollView`, use `songs.map` to render one `View` per song with `testID="song"` and `key={song.id}`.
2. Each row contains a `Text` `testID="songTitle"` with the title and a `Text` `testID="artist"` with the artist.
3. Keep the existing `Text` `testID="songCount"` showing the number of songs, e.g. `4 songs`.

`App` already renders `PlaylistScreen` with four songs.
=== hint
`{songs.map((song) => (<View key={song.id} testID="song" style={styles.row}>...</View>))}`
=== starter
import { View, Text, ScrollView, StyleSheet } from "react-native";

const MY_SONGS = [
  { id: "s1", title: "Neon Tides", artist: "Luma" },
  { id: "s2", title: "Paper Planes", artist: "The Driftwoods" },
  { id: "s3", title: "Slow Orbit", artist: "Kiko" },
  { id: "s4", title: "Rooftop Rain", artist: "Mara Vale" },
];

function PlaylistScreen({ songs }) {
  return (
    <View style={styles.screen}>
      <Text testID="songCount" style={styles.header}>{songs.length} songs</Text>
      <ScrollView>
        {/* Map over songs here */}
      </ScrollView>
    </View>
  );
}

export default function App() {
  return <PlaylistScreen songs={MY_SONGS} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  header: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  row: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  title: { fontSize: 16, fontWeight: "600" },
  artist: { color: "#6b7280" },
});
=== solution
import { View, Text, ScrollView, StyleSheet } from "react-native";

const MY_SONGS = [
  { id: "s1", title: "Neon Tides", artist: "Luma" },
  { id: "s2", title: "Paper Planes", artist: "The Driftwoods" },
  { id: "s3", title: "Slow Orbit", artist: "Kiko" },
  { id: "s4", title: "Rooftop Rain", artist: "Mara Vale" },
];

function PlaylistScreen({ songs }) {
  return (
    <View style={styles.screen}>
      <Text testID="songCount" style={styles.header}>{songs.length} songs</Text>
      <ScrollView>
        {songs.map((song) => (
          <View key={song.id} testID="song" style={styles.row}>
            <Text testID="songTitle" style={styles.title}>{song.title}</Text>
            <Text testID="artist" style={styles.artist}>{song.artist}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export default function App() {
  return <PlaylistScreen songs={MY_SONGS} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16 },
  header: { fontSize: 20, fontWeight: "700", marginBottom: 8 },
  row: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  title: { fontSize: 16, fontWeight: "600" },
  artist: { color: "#6b7280" },
});
=== tests
expr | App shows four songs | $$(tid("song")).length === 4 && text($$(tid("songTitle"))[2]) === "Slow Orbit" && text($$(tid("artist"))[1]) === "The Driftwoods"
expr | Works with a different playlist | (await render(PlaylistScreen, { songs: [{ id: "a", title: "Moss", artist: "Fern" }, { id: "b", title: "Dune", artist: "Sol" }] }), $$(tid("song")).length === 2 && text($$(tid("songTitle"))[1]) === "Dune" && text(tid("songCount")) === "2 songs")
expr | An empty playlist has no rows | (await render(PlaylistScreen, { songs: [] }), $$(tid("song")).length === 0)
code | Uses map with a key | /\.map\(/
code | Uses song.id as the key | /key=\{\s*song\.id\s*\}/
