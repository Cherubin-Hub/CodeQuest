## Switch screens with state
```jsx
const [screen, setScreen] = useState("home");

if (screen === "settings") {
  return <SettingsScreen onBack={() => setScreen("home")} />;
}
return <HomeScreen onOpen={() => setScreen("settings")} />;
```
Real apps use **React Navigation** or **Expo Router**; the idea is the same.

## Detail screen for a tapped item
```jsx
const [selectedId, setSelectedId] = useState(null);
const selected = items.find((it) => it.id === selectedId);

if (selected) {
  return (
    <View>
      <Pressable onPress={() => setSelectedId(null)}>
        <Text>‹ Back</Text>
      </Pressable>
      <Text>{selected.name}</Text>
    </View>
  );
}
```
| State value | Shows |
|---|---|
| `null` | the list |
| an id | the detail screen |

## Modal
```jsx
<Modal visible={open} transparent animationType="slide">
  <View style={styles.backdrop}>
    <View style={styles.sheet}>
      <Text>Saved!</Text>
      <Pressable onPress={() => setOpen(false)}>
        <Text>Close</Text>
      </Pressable>
    </View>
  </View>
</Modal>
```
| Prop | Meaning |
|---|---|
| `visible` | shown while `true` |
| `transparent` | screen behind stays visible |
| `animationType` | `"none"`, `"slide"` or `"fade"` |

## Bottom tab bar
```jsx
<View style={{ flex: 1 }}>
  <View style={{ flex: 1 }}>{/* content */}</View>
  <View style={{ flexDirection: "row" }}>
    <Pressable
      style={[styles.tab, tab === "home" && styles.activeTab]}
      onPress={() => setTab("home")}
    >
      <Text>Home</Text>
    </Pressable>
  </View>
</View>
```
Content with `flex: 1` pushes the bar to the bottom; tabs with `flex: 1` share the width.
