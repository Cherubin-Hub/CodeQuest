## Image
```jsx
<Image
  source={{ uri: "https://example.com/dog.png" }}
  style={{ width: 120, height: 120 }}
  resizeMode="cover"
  accessibilityLabel="A happy dog"
/>
```
| Prop | What it does |
|---|---|
| `source={{ uri }}` | Where the picture comes from |
| `style` width + height | Required for URL images |
| `resizeMode` | `"cover"` crops to fill, `"contain"` shows it all |
| `accessibilityLabel` | Description for screen readers |

## ScrollView
```jsx
<ScrollView contentContainerStyle={styles.list}>
  <Text>Row 1</Text>
  <Text>Row 2</Text>
</ScrollView>
```
A plain `View` never scrolls; long content goes in a `ScrollView`.

| Prop | Styles |
|---|---|
| `style` | The scrolling window |
| `contentContainerStyle` | The content inside (padding, gap) |

## Horizontal scrolling
```jsx
<ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
  <Text>🏖️</Text>
  <Text>🏔️</Text>
</ScrollView>
```

## Screen layout with SafeAreaView
```jsx
<SafeAreaView style={{ flex: 1 }}>
  <View style={styles.header} />
  <View style={{ flex: 1 }} />
  <View style={styles.footer} />
</SafeAreaView>
```
Keeps content clear of notches. On the web it acts like a `View`.
