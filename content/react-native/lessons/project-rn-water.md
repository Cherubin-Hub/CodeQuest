---
title: Final Project: Water Tracker
kind: project
xp: 100
gems: 25
---
=== theory
This is the **final project of the Beginner level**. Pass it and you complete the level! 🏆

You'll build a **Water Tracker**, a small app that helps you drink enough water each day. 💧 Quick buttons add a glass (`+250 ml`) or a bottle (`+500 ml`), and a text input lets you log any other amount. The screen shows your total against a daily goal of **2000 ml**, a percentage with a progress bar that fills up, a log of every drink, a message once you hit the goal, and a button to reset the day.

This time there are no steps: you start from an almost empty editor and build the whole screen yourself. It pulls together everything from this level:

- **Core components and StyleSheet** for the layout, with **flexbox** rows for the buttons
- **Pressable** buttons that call functions with arguments
- **State** for the list of drinks and the input text
- A controlled **TextInput** with validation
- A **FlatList** for the drink log, including an empty message
- Values **computed from state** on every render (total, percent, status)

Tips:

1. **Plan your state first.** You only need two pieces: an array of drinks and the input text. The total, the percent and the status message can all be computed from the drinks array, so don't store them separately.
2. **Write one `addDrink(amount)` function** and call it from all three buttons. That way the quick buttons and the custom input share the same logic.
3. **Build and check one requirement at a time** in the Preview. Run the tests often: the checklist shows exactly which requirements still need work.
=== task
Build the Water Tracker in `App`. The daily goal is `2000` ml. Keep the drinks in a state array that starts empty; each drink is an object like `{ id, amount }`.

1. A title `Text` reading `💧 Water Tracker`.
2. A `Text` with `testID="total"` showing the total and the goal, e.g. `0 / 2000 ml`, then `750 / 2000 ml`.
3. A `Text` with `testID="percent"` showing how much of the goal is done as a whole number, e.g. `0%`, `38%`. Round with `Math.round` and never show more than `100%`.
4. A progress bar: an outer `View` and inside it a `View` with `testID="bar"` whose `width` is the percent as a string, e.g. `width: "38%"`.
5. Two `Pressable`s in a row: `testID="add-250"` with the text `+250 ml` and `testID="add-500"` with the text `+500 ml`. Each adds a drink of that amount.
6. A `TextInput` with `testID="customAmount"`, placeholder `Custom ml` and `keyboardType="number-pad"`, plus a `Pressable` with `testID="addCustom"` and the text `Add`. Pressing `Add` adds a drink with the typed amount and clears the input. If the text isn't a number greater than `0`, nothing is added.
7. A `FlatList` drink log with the **newest drink first**. Each row is a `Text` with `testID="drink"` showing the amount, e.g. `250 ml`. When there are no drinks, show a `Text` with `testID="empty"` reading `No drinks yet` (use `ListEmptyComponent`).
8. A `Text` with `testID="status"` reading `Keep going!` until the total reaches the goal, then `Goal reached! 🎉`.
9. A `Pressable` with `testID="reset"` and the text `Reset` that removes every drink.

Give each drink a unique `id` (for example from a `nextId` counter in state) and use it in `keyExtractor`.
=== hint
Start with `const [drinks, setDrinks] = useState([]);` and `const [text, setText] = useState("");`. Write `addDrink(amount)` that puts a new `{ id, amount }` at the **front** of the array with `[newDrink, ...drinks]`.

Before `return`, compute the total with a loop (`let total = 0;` then add each `drink.amount`), then the percent with `Math.min(100, Math.round((total / GOAL) * 100))`. The bar's inner `View` can use a style array: `[styles.fill, { width: percent + "%" }]`.

For the custom input, `parseInt(text, 10)` gives `NaN` for text that isn't a number, so only add when the result is greater than `0` (`NaN > 0` is `false`).
=== starter
import { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";

const GOAL = 2000;

export default function App() {
  // 1. State: the list of drinks and the custom amount text
  // 2. Functions: add a drink, add the custom amount, reset
  // 3. Computed values: total, percent and the status message

  return (
    <View style={styles.screen}>
      {/* Title, total, percent and progress bar */}
      {/* Quick add buttons and the custom amount row */}
      {/* Status message, drink log and Reset button */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";

const GOAL = 2000;

export default function App() {
  const [drinks, setDrinks] = useState([]);
  const [text, setText] = useState("");
  const [nextId, setNextId] = useState(1);

  function addDrink(amount) {
    setDrinks([{ id: String(nextId), amount }, ...drinks]);
    setNextId(nextId + 1);
  }

  function addCustom() {
    const amount = parseInt(text, 10);
    if (!(amount > 0)) return;
    addDrink(amount);
    setText("");
  }

  function reset() {
    setDrinks([]);
  }

  let total = 0;
  for (const drink of drinks) {
    total += drink.amount;
  }
  const percent = Math.min(100, Math.round((total / GOAL) * 100));
  const reached = total >= GOAL;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>💧 Water Tracker</Text>

      <View style={styles.card}>
        <Text testID="total" style={styles.total}>{total} / {GOAL} ml</Text>
        <Text testID="percent" style={styles.percent}>{percent}%</Text>
        <View style={styles.track}>
          <View testID="bar" style={[styles.fill, { width: percent + "%" }]} />
        </View>
        <Text testID="status" style={[styles.status, reached && styles.statusDone]}>
          {reached ? "Goal reached! 🎉" : "Keep going!"}
        </Text>
      </View>

      <View style={styles.row}>
        <Pressable testID="add-250" style={styles.quick} onPress={() => addDrink(250)}>
          <Text style={styles.quickText}>+250 ml</Text>
        </Pressable>
        <Pressable testID="add-500" style={styles.quick} onPress={() => addDrink(500)}>
          <Text style={styles.quickText}>+500 ml</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        <TextInput
          testID="customAmount"
          style={styles.input}
          placeholder="Custom ml"
          keyboardType="number-pad"
          value={text}
          onChangeText={setText}
          onSubmitEditing={addCustom}
        />
        <Pressable testID="addCustom" style={styles.addButton} onPress={addCustom}>
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={drinks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.drinkRow}>
            <Text testID="drink" style={styles.drinkText}>{item.amount} ml</Text>
          </View>
        )}
        ListEmptyComponent={<Text testID="empty" style={styles.empty}>No drinks yet</Text>}
      />

      <Pressable testID="reset" style={styles.reset} onPress={reset}>
        <Text style={styles.resetText}>Reset</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 12, backgroundColor: "#f0f9ff" },
  title: { fontSize: 26, fontWeight: "700", color: "#0c4a6e" },
  card: { backgroundColor: "white", borderRadius: 16, padding: 16, gap: 8 },
  total: { fontSize: 22, fontWeight: "700", color: "#0369a1" },
  percent: { fontSize: 16, color: "#475569" },
  track: { height: 14, borderRadius: 7, backgroundColor: "#e0f2fe", overflow: "hidden" },
  fill: { height: 14, backgroundColor: "#0ea5e9" },
  status: { color: "#64748b", fontWeight: "600" },
  statusDone: { color: "#16a34a" },
  row: { flexDirection: "row", gap: 8 },
  quick: { flex: 1, alignItems: "center", padding: 14, borderRadius: 12, backgroundColor: "#0ea5e9" },
  quickText: { color: "white", fontWeight: "700", fontSize: 16 },
  input: { flex: 1, borderWidth: 1, borderColor: "#bae6fd", borderRadius: 10, padding: 10, backgroundColor: "white" },
  addButton: { justifyContent: "center", paddingHorizontal: 16, borderRadius: 10, backgroundColor: "#0369a1" },
  addText: { color: "white", fontWeight: "700" },
  drinkRow: { padding: 12, marginBottom: 6, borderRadius: 10, backgroundColor: "white" },
  drinkText: { fontSize: 16, color: "#0c4a6e" },
  empty: { color: "#94a3b8", textAlign: "center", padding: 12 },
  reset: { alignItems: "center", padding: 12 },
  resetText: { color: "#dc2626", fontWeight: "700" },
});
=== tests
expr | Shows the title 💧 Water Tracker | text().includes("💧 Water Tracker")
expr | Starts at 0 / 2000 ml, 0% and Keep going! | text(tid("total")) === "0 / 2000 ml" && text(tid("percent")) === "0%" && text(tid("status")) === "Keep going!"
expr | The log shows No drinks yet when empty | text(tid("empty")) === "No drinks yet" && $$(tid("drink")).length === 0
expr | +250 ml and +500 ml add to the total | (await press(tid("add-250")), await press(tid("add-500")), await press(tid("add-250")), text(tid("total")) === "1000 / 2000 ml" && text(tid("percent")) === "50%")
expr | The percent is rounded to a whole number | (await press(tid("add-250")), await press(tid("add-500")), text(tid("total")) === "750 / 2000 ml" && text(tid("percent")) === "38%")
expr | The progress bar width matches the percent | (await press(tid("add-500")), await press(tid("add-250")), ($(tid("bar")).style.width || css(tid("bar")).width) === "38%")
expr | The drink log lists every drink, newest first | (await press(tid("add-250")), await press(tid("add-500")), $$(tid("drink")).map((el) => text(el)).join(",") === "500 ml,250 ml" && !$(tid("empty")))
expr | A custom amount is added and the input is cleared | (await type(tid("customAmount"), "330"), await press(tid("addCustom")), text(tid("total")) === "330 / 2000 ml" && text(tid("drink")) === "330 ml" && $(tid("customAmount")).value === "")
expr | Empty, zero or non-number amounts add nothing | (await press(tid("addCustom")), await type(tid("customAmount"), "abc"), await press(tid("addCustom")), await type(tid("customAmount"), "0"), await press(tid("addCustom")), $$(tid("drink")).length === 0 && text(tid("total")) === "0 / 2000 ml")
expr | Reaching the goal shows Goal reached! 🎉 and caps at 100% | (await press(tid("add-500")), await press(tid("add-500")), await press(tid("add-500")), text(tid("status")) === "Keep going!" && (await type(tid("customAmount"), "700"), await press(tid("addCustom")), text(tid("total")) === "2200 / 2000 ml" && text(tid("percent")) === "100%" && text(tid("status")) === "Goal reached! 🎉"))
expr | Reset clears every drink | (await press(tid("add-500")), await type(tid("customAmount"), "200"), await press(tid("addCustom")), await press(tid("reset")), text(tid("total")) === "0 / 2000 ml" && text(tid("percent")) === "0%" && $$(tid("drink")).length === 0 && text(tid("empty")) === "No drinks yet")
expr | The custom input has the placeholder Custom ml | $(tid("customAmount")).getAttribute("placeholder") === "Custom ml"
