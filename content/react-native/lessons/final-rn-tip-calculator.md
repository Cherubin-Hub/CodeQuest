---
title: Final: Tip Calculator
kind: mastery
xp: 40
gems: 10
---
=== theory
Your last challenge: a tip calculator for splitting the bill after a meal with friends. 🍽️ It combines a controlled `TextInput`, a row of option buttons with a selected style, a +/− counter with a minimum, and a value computed from state on every render. Remember that a `TextInput` always gives you a **string**, so turn it into a number before doing math, and handle input that isn't a number.
=== task
Build the calculator in `App`. Keep three state values: the bill text (starts `""`), the tip percent (starts `15`) and the number of people (starts `1`).

1. A `TextInput` with `testID="bill"`, placeholder `Bill amount` and `keyboardType="decimal-pad"`, controlled by the bill text.
2. Three tip buttons in a row (`flexDirection: "row"`): `Pressable`s with `testID="tip-10"`, `"tip-15"` and `"tip-20"`, showing `10%`, `15%` and `20%`. Pressing one selects that percent. Every tip button uses `styles.tip`; the selected one also gets `styles.tipSelected`, which must set `backgroundColor: "#0ea5e9"`.
3. People: a `Pressable` with `testID="minus"` (text `−`), a `Text` with `testID="people"` showing the number, and a `Pressable` with `testID="plus"` (text `+`). The number never goes below `1`.
4. A `Text` with `testID="perPerson"` showing `$` and the amount each person pays, with two decimals: `bill × (1 + tip / 100) ÷ people`, formatted with `toFixed(2)`. If the bill isn't a valid number, treat it as `0` (so it shows `$0.00`).
=== hint
`const amount = parseFloat(bill) || 0;` then `const each = (amount * (1 + tip / 100)) / people;` and show `${each.toFixed(2)}`.
=== starter
import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";

export default function App() {
  // Build the tip calculator here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🍽️ Split the Bill</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 26, fontWeight: "700" },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";

const tipOptions = [10, 15, 20];

export default function App() {
  const [bill, setBill] = useState("");
  const [tip, setTip] = useState(15);
  const [people, setPeople] = useState(1);

  const amount = parseFloat(bill) || 0;
  const each = (amount * (1 + tip / 100)) / people;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🍽️ Split the Bill</Text>
      <TextInput
        testID="bill"
        style={styles.input}
        placeholder="Bill amount"
        keyboardType="decimal-pad"
        value={bill}
        onChangeText={setBill}
      />
      <View style={styles.row}>
        {tipOptions.map((option) => (
          <Pressable
            key={option}
            testID={"tip-" + option}
            style={[styles.tip, tip === option && styles.tipSelected]}
            onPress={() => setTip(option)}
          >
            <Text style={tip === option && styles.tipSelectedText}>{option}%</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        <Pressable testID="minus" style={styles.round} onPress={() => setPeople(Math.max(1, people - 1))}>
          <Text style={styles.roundText}>−</Text>
        </Pressable>
        <Text testID="people" style={styles.people}>{people}</Text>
        <Pressable testID="plus" style={styles.round} onPress={() => setPeople(people + 1)}>
          <Text style={styles.roundText}>+</Text>
        </Pressable>
      </View>
      <Text style={styles.label}>Each person pays</Text>
      <Text testID="perPerson" style={styles.total}>${each.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 16 },
  title: { fontSize: 26, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  tip: { flex: 1, alignItems: "center", padding: 12, borderRadius: 10, backgroundColor: "#e2e8f0" },
  tipSelected: { backgroundColor: "#0ea5e9" },
  tipSelectedText: { color: "white", fontWeight: "700" },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "#e2e8f0" },
  roundText: { fontSize: 22 },
  people: { fontSize: 22, fontWeight: "700", minWidth: 30, textAlign: "center" },
  label: { color: "#64748b" },
  total: { fontSize: 40, fontWeight: "700" },
});
=== tests
expr | A $100 bill with the default 15% tip is $115.00 | (await type(tid("bill"), "100"), text(tid("perPerson")) === "$115.00" && text(tid("people")) === "1")
expr | 20% tip split between 2 people | (await type(tid("bill"), "100"), await press(tid("tip-20")), await press(tid("plus")), text(tid("people")) === "2" && text(tid("perPerson")) === "$60.00")
expr | Rounds to two decimals | (await type(tid("bill"), "50"), await press(tid("tip-10")), await press(tid("plus")), await press(tid("plus")), text(tid("perPerson")) === "$18.33")
expr | People never go below 1 and a bad bill shows $0.00 | (await press(tid("minus")), await type(tid("bill"), "abc"), text(tid("people")) === "1" && text(tid("perPerson")) === "$0.00")
expr | Only the selected tip button is highlighted | css(tid("tip-15")).backgroundColor === "rgb(14, 165, 233)" && (await press(tid("tip-20")), css(tid("tip-20")).backgroundColor === "rgb(14, 165, 233)" && css(tid("tip-15")).backgroundColor !== "rgb(14, 165, 233)" && css($(tid("tip-10")).parentElement).flexDirection === "row")
