---
title: Recap: Images and Scrolling
kind: mastery
---
=== theory
Quick recap:

- `Image` takes `source={{ uri }}`, **needs a width and height**, and should have an `accessibilityLabel`.
- Long content only scrolls inside a `ScrollView`; padding and gaps go in `contentContainerStyle`, and `horizontal` scrolls sideways.
- `SafeAreaView` with `flex: 1` keeps the screen clear of notches and fills the phone.

Now combine them into a little space photo gallery. 🔭
=== task
Finish the space gallery.

**`Photo`** receives `uri` and `caption`. It returns a `View` with `style={styles.card}` containing:
- an `Image` with `testID="photo"`, `source={{ uri }}`, `style={styles.image}` and `accessibilityLabel` set to the caption
- a `Text` with `testID="caption"` showing the caption

**`App`** returns a `SafeAreaView` with `style={styles.screen}` containing:
1. a `Text` that says `Deep Space Gallery`
2. a `ScrollView` with `testID="gallery"` and `contentContainerStyle={styles.list}` that renders one `Photo` for each item in the `photos` array (use `map`, with `key={photo.caption}`)
=== hint
Inside the ScrollView: `{photos.map((photo) => <Photo key={photo.caption} uri={photo.uri} caption={photo.caption} />)}`.
=== starter
import { View, Text, StyleSheet } from "react-native";

const photos = [
  { caption: "Ring Nebula", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='34' fill='none' stroke='%23f472b6' stroke-width='12'/></svg>" },
  { caption: "Red Planet", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='40' fill='%23ef4444'/></svg>" },
  { caption: "Blue Moon", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='30' fill='%2393c5fd'/></svg>" },
];

function Photo({ uri, caption }) {
  // Show the image and its caption
  return <View style={styles.card} />;
}

export default function App() {
  return (
    <View>
      {/* SafeAreaView with a title and a ScrollView of photos */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#020617" },
  title: { fontSize: 24, fontWeight: "700", color: "#f8fafc", padding: 16 },
  list: { paddingHorizontal: 16, gap: 16 },
  card: { borderRadius: 12, overflow: "hidden", backgroundColor: "#1e293b" },
  image: { width: 200, height: 120 },
  caption: { color: "#e2e8f0", padding: 10 },
});
=== solution
import { SafeAreaView, ScrollView, View, Text, Image, StyleSheet } from "react-native";

const photos = [
  { caption: "Ring Nebula", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='34' fill='none' stroke='%23f472b6' stroke-width='12'/></svg>" },
  { caption: "Red Planet", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='40' fill='%23ef4444'/></svg>" },
  { caption: "Blue Moon", uri: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='200' height='120' fill='%230f172a'/><circle cx='100' cy='60' r='30' fill='%2393c5fd'/></svg>" },
];

function Photo({ uri, caption }) {
  return (
    <View style={styles.card}>
      <Image testID="photo" source={{ uri }} style={styles.image} accessibilityLabel={caption} />
      <Text testID="caption" style={styles.caption}>
        {caption}
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Deep Space Gallery</Text>
      <ScrollView testID="gallery" contentContainerStyle={styles.list}>
        {photos.map((photo) => (
          <Photo key={photo.caption} uri={photo.uri} caption={photo.caption} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#020617" },
  title: { fontSize: 24, fontWeight: "700", color: "#f8fafc", padding: 16 },
  list: { paddingHorizontal: 16, gap: 16 },
  card: { borderRadius: 12, overflow: "hidden", backgroundColor: "#1e293b" },
  image: { width: 200, height: 120 },
  caption: { color: "#e2e8f0", padding: 10 },
});
=== tests
code | Uses SafeAreaView | /<SafeAreaView\b/
expr | The gallery has three photos with captions | $$(tid("gallery") + " " + tid("photo")).length === 3 && $$(tid("caption")).map(c => text(c)).join(",") === "Ring Nebula,Red Planet,Blue Moon"
expr | Each image is labelled with its caption | $$(tid("photo") + " img").map(i => i.getAttribute("alt")).join(",") === "Ring Nebula,Red Planet,Blue Moon"
expr | Photo works with any caption and picture | (await render(Photo, { uri: photos[1].uri, caption: "Comet Tail" }), text(tid("caption")) === "Comet Tail" && decodeURIComponent($(tid("photo") + " img").getAttribute("src")) === photos[1].uri && css(tid("photo")).width === "200px")
expr | The title is shown | text().startsWith("Deep Space Gallery")
