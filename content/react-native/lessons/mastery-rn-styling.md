---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to show off your styling skills! You'll design a track card for a music player app using everything from this chapter: `StyleSheet.create`, numbers and colors, borders, text styles and a conditional style array. The same component should look different depending on whether its song is playing.
=== task
Finish `TrackCard({ title, artist, playing })`. Write these styles in `StyleSheet.create` and apply them:

- `card` on the `View` with `testID="card"`: `backgroundColor: "#18181b"`, `borderRadius: 12`, `padding: 16`.
- `active`: `borderWidth: 2`, `borderColor: "#22c55e"`. The card uses a style array so `active` is added **only when `playing` is true**.
- `title` on the `Text` with `testID="title"`: `fontSize: 20`, `fontWeight: "700"`, `color: "#ffffff"`.
- `artist` on the `Text` with `testID="artist"`: `fontSize: 14`, `color: "#a1a1aa"`.
- The `Text` with `testID="status"` shows `▶ Now playing` when `playing` is true and `Paused` otherwise. It always uses the `status` style (`fontSize: 12`, `color: "#a1a1aa"`), plus a `statusOn` style (`color: "#22c55e"`) only when playing.

`App` already renders two cards; leave it as it is.
=== hint
Use `style={[styles.card, playing && styles.active]}` and the same pattern for the status. Pick the status text with `playing ? "▶ Now playing" : "Paused"`.
=== starter
import { View, Text, StyleSheet } from "react-native";

function TrackCard({ title, artist, playing }) {
  return (
    <View testID="card">
      <Text testID="title">{title}</Text>
      <Text testID="artist">{artist}</Text>
      <Text testID="status">Paused</Text>
    </View>
  );
}

export default function App() {
  return (
    <View>
      <TrackCard title="Midnight Drive" artist="Neon Coast" playing={true} />
      <TrackCard title="Paper Kites" artist="Lumen" playing={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  // card, active, title, artist, status, statusOn
});
=== solution
import { View, Text, StyleSheet } from "react-native";

function TrackCard({ title, artist, playing }) {
  return (
    <View testID="card" style={[styles.card, playing && styles.active]}>
      <Text testID="title" style={styles.title}>{title}</Text>
      <Text testID="artist" style={styles.artist}>{artist}</Text>
      <Text testID="status" style={[styles.status, playing && styles.statusOn]}>
        {playing ? "▶ Now playing" : "Paused"}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <View>
      <TrackCard title="Midnight Drive" artist="Neon Coast" playing={true} />
      <TrackCard title="Paper Kites" artist="Lumen" playing={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#18181b",
    borderRadius: 12,
    padding: 16,
  },
  active: {
    borderWidth: 2,
    borderColor: "#22c55e",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#ffffff",
  },
  artist: {
    fontSize: 14,
    color: "#a1a1aa",
  },
  status: {
    fontSize: 12,
    color: "#a1a1aa",
  },
  statusOn: {
    color: "#22c55e",
  },
});
=== tests
expr | The card is dark with rounded corners and padding | (await render(TrackCard, { title: "Echo", artist: "Vale", playing: false }), css(tid("card")).backgroundColor === "rgb(24, 24, 27)" && css(tid("card")).paddingTop === "16px" && styles.card.borderRadius === 12)
expr | Title and artist are styled | (await render(TrackCard, { title: "Echo", artist: "Vale", playing: false }), css(tid("title")).fontSize === "20px" && css(tid("title")).fontWeight === "700" && css(tid("title")).color === "rgb(255, 255, 255)" && css(tid("artist")).fontSize === "14px" && css(tid("artist")).color === "rgb(161, 161, 170)")
expr | A playing card gets a green border and a green Now playing status | (await render(TrackCard, { title: "Echo", artist: "Vale", playing: true }), css(tid("card")).borderTopWidth === "2px" && css(tid("card")).borderTopColor === "rgb(34, 197, 94)" && text(tid("status")) === "▶ Now playing" && css(tid("status")).color === "rgb(34, 197, 94)")
expr | A paused card has no border and a grey Paused status | (await render(TrackCard, { title: "Echo", artist: "Vale", playing: false }), css(tid("card")).borderTopWidth !== "2px" && text(tid("status")) === "Paused" && css(tid("status")).color === "rgb(161, 161, 170)" && css(tid("status")).fontSize === "12px")
