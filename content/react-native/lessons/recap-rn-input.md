---
title: Recap: Text Input
kind: mastery
---
=== theory
Quick recap of text input in React Native:

- `TextInput` + `value` + **`onChangeText`** (gives you the string, not an event) = a controlled input.
- Props like `placeholder`, `maxLength`, `secureTextEntry`, `multiline` and `keyboardType` shape the input.
- To submit: use the state, then clear it with `setX("")`. `onSubmitEditing` handles the keyboard's return key.
- Validate by computing from state each render, show an error `Text`, and set `disabled` on the button.
=== task
Build a wallet "add expense" form 💳:

1. `TextInput` `testID="label"` (placeholder `What for?`, `maxLength={20}`) and `TextInput` `testID="amount"` (placeholder `0.00`, `keyboardType="decimal-pad"`), both controlled.
2. The form is valid when the trimmed label isn't empty **and** `Number(amount)` is greater than `0`.
3. If `amount` is not empty and `Number(amount)` is not greater than 0 (or not a number), show `Text` `testID="amountError"` reading `Enter an amount above 0`.
4. `Button` `testID="add"` titled `Add expense` is disabled unless the form is valid. Pressing it adds the amount to a `total` state (starts `0`), sets a `Text` `testID="lastItem"` to `Added: ` plus the trimmed label, and clears both inputs.
5. `Text` `testID="total"` shows `Total: $` plus the total with 2 decimals, e.g. `Total: $12.50` (use `total.toFixed(2)`).
=== hint
`const value = Number(amount); const valid = label.trim() !== "" && value > 0;` and `setTotal((t) => t + value)`. `Number("abc")` is `NaN`, and `NaN > 0` is `false`.
=== starter
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  // Your state and validation here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>💳 Add expense</Text>
      {/* Inputs, error, button, last item and total here */}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 10 },
  error: { color: "#dc2626" },
  total: { fontSize: 24, fontWeight: "700", marginTop: 12 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [total, setTotal] = useState(0);
  const [lastItem, setLastItem] = useState("");

  const value = Number(amount);
  const amountBad = amount !== "" && !(value > 0);
  const valid = label.trim() !== "" && value > 0;

  function addExpense() {
    setTotal((t) => t + value);
    setLastItem("Added: " + label.trim());
    setLabel("");
    setAmount("");
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>💳 Add expense</Text>
      <TextInput
        testID="label"
        style={styles.input}
        placeholder="What for?"
        maxLength={20}
        value={label}
        onChangeText={setLabel}
      />
      <TextInput
        testID="amount"
        style={styles.input}
        placeholder="0.00"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      {amountBad && <Text testID="amountError" style={styles.error}>Enter an amount above 0</Text>}
      <Button testID="add" title="Add expense" disabled={!valid} onPress={addExpense} />
      <Text testID="lastItem">{lastItem}</Text>
      <Text testID="total" style={styles.total}>Total: ${total.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 10 },
  error: { color: "#dc2626" },
  total: { fontSize: 24, fontWeight: "700", marginTop: 12 },
});
=== tests
expr | Starts at Total: $0.00 with placeholders | text(tid("total")) === "Total: $0.00" && $(tid("label")).getAttribute("placeholder") === "What for?" && $(tid("amount")).getAttribute("placeholder") === "0.00" && $(tid("label")).getAttribute("maxlength") === "20"
expr | A bad amount shows the error and can't be added | (await type(tid("label"), "Snacks"), await type(tid("amount"), "abc"), await press(tid("add")), text(tid("amountError")) === "Enter an amount above 0" && text(tid("total")) === "Total: $0.00")
expr | A missing label can't be added | (await type(tid("amount"), "5"), await press(tid("add")), text(tid("total")) === "Total: $0.00" && $(tid("amountError")) === null)
expr | Adding updates total, last item and clears inputs | (await type(tid("label"), " Coffee "), await type(tid("amount"), "4.5"), await press(tid("add")), text(tid("total")) === "Total: $4.50" && $(tid("lastItem")).textContent === "Added: Coffee" && $(tid("label")).value === "" && $(tid("amount")).value === "")
expr | Two expenses add up | (await type(tid("label"), "Bus"), await type(tid("amount"), "2.25"), await press(tid("add")), await type(tid("label"), "Lunch"), await type(tid("amount"), "10"), await press(tid("add")), text(tid("total")) === "Total: $12.25" && text(tid("lastItem")) === "Added: Lunch")
