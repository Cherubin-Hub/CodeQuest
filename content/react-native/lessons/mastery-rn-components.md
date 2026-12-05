---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put components, props, `children` and style props together! You'll build a playlist screen for a music player out of two small, reusable pieces. No new ideas here, just everything from this chapter working as a team. 🎧
=== task
Build two components and use them in `App`.

**`Section`** receives `heading` and `children`. It returns a `View` with `testID="section"` containing a `Text` with `testID="heading"` showing the heading, followed by the children.

**`SongRow`** receives `title`, `artist` and `style`. It returns a `View` with `testID="songRow"` and `style={[styles.row, style]}`, containing:
- a `Text` with `testID="songTitle"` showing the title
- a `Text` with `testID="songArtist"` showing the artist

**`App`** renders one `Section` with heading `Road Trip Mix` and three `SongRow`s inside it, in this order:
1. `Highway Hum` by `The Mileposts`
2. `Desert Lights` by `Nova Bay`, with `style={styles.nowPlaying}`
3. `Last Exit` by `Juniper Lane`
=== hint
`SongRow` looks like the `Tag` from the last lesson: merge with `[styles.row, style]`. `Section` puts `{children}` after its heading.
=== starter
import { View, Text, StyleSheet } from "react-native";

// Create Section and SongRow here

export default function App() {
  return (
    <View style={styles.screen}>
      {/* Build the Road Trip Mix section */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, backgroundColor: "#0f172a" },
  heading: { fontSize: 22, fontWeight: "700", color: "#f8fafc", marginBottom: 12 },
  row: { padding: 12, borderRadius: 10, marginBottom: 8, backgroundColor: "#1e293b" },
  nowPlaying: { backgroundColor: "#166534" },
  title: { fontSize: 16, color: "#f8fafc" },
  artist: { fontSize: 13, color: "#94a3b8" },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

function Section({ heading, children }) {
  return (
    <View testID="section">
      <Text testID="heading" style={styles.heading}>
        {heading}
      </Text>
      {children}
    </View>
  );
}

function SongRow({ title, artist, style }) {
  return (
    <View testID="songRow" style={[styles.row, style]}>
      <Text testID="songTitle" style={styles.title}>
        {title}
      </Text>
      <Text testID="songArtist" style={styles.artist}>
        {artist}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Section heading="Road Trip Mix">
        <SongRow title="Highway Hum" artist="The Mileposts" />
        <SongRow title="Desert Lights" artist="Nova Bay" style={styles.nowPlaying} />
        <SongRow title="Last Exit" artist="Juniper Lane" />
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, backgroundColor: "#0f172a" },
  heading: { fontSize: 22, fontWeight: "700", color: "#f8fafc", marginBottom: 12 },
  row: { padding: 12, borderRadius: 10, marginBottom: 8, backgroundColor: "#1e293b" },
  nowPlaying: { backgroundColor: "#166534" },
  title: { fontSize: 16, color: "#f8fafc" },
  artist: { fontSize: 13, color: "#94a3b8" },
});
=== tests
expr | The section is headed Road Trip Mix with three songs inside | text(tid("heading")) === "Road Trip Mix" && $$(tid("section") + " " + tid("songRow")).length === 3
expr | Songs and artists are in the right order | $$(tid("songTitle")).map(t => text(t)).join(",") === "Highway Hum,Desert Lights,Last Exit" && text($$(tid("songArtist"))[2]) === "Juniper Lane"
expr | Only the second song is highlighted | css($$(tid("songRow"))[1]).backgroundColor === "rgb(22, 101, 52)" && css($$(tid("songRow"))[0]).backgroundColor === "rgb(30, 41, 59)"
expr | SongRow works with any props | (await render(SongRow, { title: "Rain Song", artist: "Mira" }), text(tid("songTitle")) === "Rain Song" && text(tid("songArtist")) === "Mira")
expr | Section shows any heading | (await render(Section, { heading: "Chill Vibes" }), text(tid("heading")) === "Chill Vibes")
