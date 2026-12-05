---
title: Pop-Up Sheets with Modal
kind: theory_practice
---
=== theory
Sometimes you want a panel to slide up **over** the current screen: a confirmation, a filter sheet, a quick tip. React Native has a built-in `Modal` component for this. It shows its children on top of everything else while `visible` is `true`:

```jsx
const [open, setOpen] = useState(false);

<Modal visible={open} transparent animationType="fade">
  <View style={styles.backdrop}>
    <View style={styles.sheet}>
      <Text>Workout saved! 💪</Text>
      <Pressable onPress={() => setOpen(false)}>
        <Text>OK</Text>
      </Pressable>
    </View>
  </View>
</Modal>
```

- `visible` is controlled by state, just like showing and hiding anything else.
- `transparent` keeps the screen underneath visible, so a dim `rgba(...)` backdrop looks like an overlay.
- `animationType` can be `"none"` (the default), `"slide"` (up from the bottom) or `"fade"`.

A modal never closes by itself: always give the user a button that sets the state back to `false`. Try it in the Preview and watch the sheet slide in.
=== task
Build a pet-care tip sheet.

1. Add a state value `open` that starts as `false`.
2. The `Pressable` with `testID="openTips"` (text `Feeding tips`) sets `open` to `true`.
3. Add a `Modal` with `visible={open}`, `transparent` and `animationType="slide"`.
4. Inside it, put a backdrop `View` (use `styles.backdrop`) containing a `View` with `testID="sheet"` (use `styles.sheet`). The sheet holds a `Text` saying `Feed your puppy twice a day 🐶` and a `Pressable` with `testID="closeTips"` and the text `Close`, which sets `open` back to `false`.
=== hint
`<Modal visible={open} transparent animationType="slide">` wraps the backdrop and sheet. The close button calls `setOpen(false)`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";

export default function App() {
  // Add the open state here

  return (
    <View style={styles.screen}>
      <Pressable testID="openTips" style={styles.button}>
        <Text style={styles.buttonText}>Feeding tips</Text>
      </Pressable>
      {/* Add the Modal here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center" },
  button: { backgroundColor: "#f97316", padding: 14, borderRadius: 12 },
  buttonText: { color: "white", fontWeight: "700" },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  close: { color: "#f97316", fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";

export default function App() {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.screen}>
      <Pressable testID="openTips" style={styles.button} onPress={() => setOpen(true)}>
        <Text style={styles.buttonText}>Feeding tips</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide">
        <View style={styles.backdrop}>
          <View testID="sheet" style={styles.sheet}>
            <Text>Feed your puppy twice a day 🐶</Text>
            <Pressable testID="closeTips" onPress={() => setOpen(false)}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center" },
  button: { backgroundColor: "#f97316", padding: 14, borderRadius: 12 },
  buttonText: { color: "white", fontWeight: "700" },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  close: { color: "#f97316", fontWeight: "700" },
});
=== tests
expr | The sheet is hidden at first | $(tid("sheet")) === null
expr | Pressing Feeding tips opens the sheet | (await press(tid("openTips")), text(tid("sheet")).includes("Feed your puppy twice a day 🐶"))
expr | Close hides the sheet again | (await press(tid("openTips")), await press(tid("closeTips")), !$(tid("sheet")) || css(tid("sheet")).pointerEvents === "none")
code | The Modal is transparent and slides in | /<Modal\b(?=[^>]*\btransparent\b)(?=[^>]*animationType=["']slide["'])/
