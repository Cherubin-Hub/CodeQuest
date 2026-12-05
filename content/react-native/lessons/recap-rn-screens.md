---
title: Recap: Screens and Modals
kind: mastery
---
=== theory
Quick recap of this chapter:

- A `screen` state plus an early `return` swaps whole screens.
- Storing the tapped **item** (or `null`) gives you a detail screen with a back button.
- `<Modal visible={open} transparent animationType="slide">` shows a sheet on top; a button sets the state back to `false` to close it.
- A row of `Pressable`s with a style array makes a tab bar.

Now combine screens, a modal and shared state in one small wallet app.
=== task
Build a pocket-money wallet with two screens and a modal. Keep three state values: `screen` (starts `"home"`), `balance` (starts `120`) and `addOpen` (starts `false`).

**Home screen** (`View` with `testID="home"`):
- a `Text` with `testID="balance"` showing `$` and the balance, e.g. `$120`
- a `Pressable` with `testID="openAdd"` and text `Add money` that opens the modal
- a `Pressable` with `testID="openHistory"` and text `History` that switches `screen` to `"history"`

**Modal** (`transparent`, `animationType="slide"`, `visible={addOpen}`), containing a `View` with `testID="addSheet"` with:
- a `Pressable` with `testID="add10"` and text `+ $10` that adds 10 to the balance **and** closes the modal
- a `Pressable` with `testID="cancel"` and text `Cancel` that just closes the modal

**History screen** (`View` with `testID="history"`, shown instead of home):
- a `Text` saying `Current balance: $` and the balance, with `testID="summary"` (e.g. `Current balance: $130`)
- a `Pressable` with `testID="back"` and text `‹ Back` that returns to `"home"`
=== hint
The modal can live inside the home screen's `View`. In the `+ $10` handler call both `setBalance(balance + 10)` and `setAddOpen(false)`.
=== starter
import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";

export default function App() {
  const [balance, setBalance] = useState(120);
  // Add the screen and addOpen state here

  // Return the history screen when screen is "history"

  return (
    <View testID="home" style={styles.screen}>
      <Text style={styles.label}>Wallet 👛</Text>
      <Text testID="balance" style={styles.balance}>${balance}</Text>
      {/* Add the Add money and History buttons, and the Modal */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  label: { fontSize: 16, color: "#6b7280" },
  balance: { fontSize: 40, fontWeight: "700" },
  button: { backgroundColor: "#0f766e", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 12 },
});
=== solution
import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";

export default function App() {
  const [balance, setBalance] = useState(120);
  const [screen, setScreen] = useState("home");
  const [addOpen, setAddOpen] = useState(false);

  function addTen() {
    setBalance(balance + 10);
    setAddOpen(false);
  }

  if (screen === "history") {
    return (
      <View testID="history" style={styles.screen}>
        <Text testID="summary" style={styles.label}>Current balance: ${balance}</Text>
        <Pressable testID="back" style={styles.button} onPress={() => setScreen("home")}>
          <Text style={styles.buttonText}>‹ Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View testID="home" style={styles.screen}>
      <Text style={styles.label}>Wallet 👛</Text>
      <Text testID="balance" style={styles.balance}>${balance}</Text>
      <Pressable testID="openAdd" style={styles.button} onPress={() => setAddOpen(true)}>
        <Text style={styles.buttonText}>Add money</Text>
      </Pressable>
      <Pressable testID="openHistory" style={styles.button} onPress={() => setScreen("history")}>
        <Text style={styles.buttonText}>History</Text>
      </Pressable>
      <Modal visible={addOpen} transparent animationType="slide">
        <View style={styles.backdrop}>
          <View testID="addSheet" style={styles.sheet}>
            <Pressable testID="add10" style={styles.button} onPress={addTen}>
              <Text style={styles.buttonText}>+ $10</Text>
            </Pressable>
            <Pressable testID="cancel" onPress={() => setAddOpen(false)}>
              <Text>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 12 },
  label: { fontSize: 16, color: "#6b7280" },
  balance: { fontSize: 40, fontWeight: "700" },
  button: { backgroundColor: "#0f766e", padding: 12, borderRadius: 10, alignItems: "center" },
  buttonText: { color: "white", fontWeight: "700" },
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0, 0, 0, 0.4)" },
  sheet: { backgroundColor: "white", padding: 24, gap: 12 },
});
=== tests
expr | Starts on home with $120 and no sheet | text(tid("balance")) === "$120" && $(tid("addSheet")) === null
expr | + $10 adds money and closes the modal | (await press(tid("openAdd")), await press(tid("add10")), text(tid("balance")) === "$130" && (!$(tid("addSheet")) || css(tid("addSheet")).pointerEvents === "none"))
expr | Cancel closes without adding | (await press(tid("openAdd")), await press(tid("cancel")), text(tid("balance")) === "$120" && (!$(tid("addSheet")) || css(tid("addSheet")).pointerEvents === "none"))
expr | History shows the current balance | (await press(tid("openAdd")), await press(tid("add10")), await press(tid("openHistory")), $(tid("home")) === null && text(tid("summary")) === "Current balance: $130")
expr | Back returns home | (await press(tid("openHistory")), await press(tid("back")), $(tid("history")) === null && text(tid("balance")) === "$120")
