---
title: Showing Images
kind: theory_practice
---
=== theory
The `Image` component shows a picture. Instead of `src`, it takes a `source` prop. For a picture from a URL, pass an object with a `uri`:

```jsx
<Image
  source={{ uri: "https://example.com/sunset.png" }}
  style={{ width: 120, height: 80 }}
  resizeMode="cover"
  accessibilityLabel="Sunset over the bay"
/>
```

Three things are different from a web `<img>`:

- **Width and height are required** for URL images. A phone can't know the size before downloading, so without them the image is 0 × 0 and invisible.
- `resizeMode` decides how the picture fits its box: `"cover"` fills and crops, `"contain"` shows it all.
- `accessibilityLabel` describes the image for screen readers (like `alt` on the web).

In CodeQuest there's no internet, so we use tiny **SVG data URIs**: the whole picture is written inside the `uri` string.
=== task
Add an `Image` above the name for this astronaut profile:

- `testID="avatar"`
- `source={{ uri: avatarUri }}` (the constant is already defined)
- `style={styles.avatar}` (96 × 96, already in the StyleSheet)
- `accessibilityLabel="Astronaut avatar"`

Remember to import `Image` from `"react-native"`.
=== hint
`<Image testID="avatar" source={{ uri: avatarUri }} style={styles.avatar} accessibilityLabel="Astronaut avatar" />`
=== starter
import { View, Text, StyleSheet } from "react-native";

const avatarUri =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><circle cx='48' cy='48' r='46' fill='%236366f1'/><circle cx='48' cy='40' r='18' fill='%23e0e7ff'/></svg>";

export default function App() {
  return (
    <View style={styles.profile}>
      {/* Add the avatar Image here */}
      <Text style={styles.name}>Commander Vega</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: "center", padding: 24, gap: 12 },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  name: { fontSize: 20, fontWeight: "700" },
});
=== solution
import { View, Text, Image, StyleSheet } from "react-native";

const avatarUri =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><circle cx='48' cy='48' r='46' fill='%236366f1'/><circle cx='48' cy='40' r='18' fill='%23e0e7ff'/></svg>";

export default function App() {
  return (
    <View style={styles.profile}>
      <Image
        testID="avatar"
        source={{ uri: avatarUri }}
        style={styles.avatar}
        accessibilityLabel="Astronaut avatar"
      />
      <Text style={styles.name}>Commander Vega</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: "center", padding: 24, gap: 12 },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  name: { fontSize: 20, fontWeight: "700" },
});
=== tests
code | Uses an Image component | /<Image\b/
expr | The image shows the avatar picture | decodeURIComponent($(tid("avatar") + " img").getAttribute("src")) === avatarUri
expr | The image is labelled Astronaut avatar | $(tid("avatar") + " img").getAttribute("alt") === "Astronaut avatar"
expr | The image is 96 × 96 | css(tid("avatar")).width === "96px" && css(tid("avatar")).height === "96px"
