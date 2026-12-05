---
title: Sending and Clearing Input
kind: theory_practice
---
=== theory
Most inputs are paired with an action: send a chat message, add a to-do, search. The pattern is always the same: read the input's state, use it, then **clear** it by setting the state back to `""`.

```jsx
const [draft, setDraft] = useState("");
const [lastSent, setLastSent] = useState("");

function send() {
  setLastSent(draft);
  setDraft(""); // the TextInput empties because it's controlled
}

<TextInput value={draft} onChangeText={setDraft} onSubmitEditing={send} />
<Button title="Send" onPress={send} />
```

Clearing only works because the input is controlled: `value={draft}` follows the state, so `setDraft("")` wipes the box.

`onSubmitEditing` fires when the user taps the keyboard's return/"done" key, so people can send without reaching for the button. Point both at the same function.
=== task
Build a tiny chat composer:

1. The `TextInput` with `testID="draft"` is controlled by a `draft` state (starts `""`) and calls `send` on `onSubmitEditing`.
2. The `Button` with `testID="send"` and title `Send` calls `send` when pressed.
3. `send` stores the draft as the last message, adds 1 to a `sentCount` state, and clears the input.
4. `Text` `testID="last"` shows `Last message: ` plus the last sent text. `Text` `testID="count"` shows `Sent: ` plus the count, e.g. `Sent: 2`.
=== hint
Inside `send`: `setLastSent(draft); setSentCount((c) => c + 1); setDraft("");`
=== starter
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  // Add draft, lastSent and sentCount state here

  // Write the send function here

  return (
    <View style={styles.screen}>
      <Text testID="last" style={styles.bubble}>Last message: </Text>
      <Text testID="count" style={styles.count}>Sent: 0</Text>
      <View style={styles.composer}>
        <TextInput testID="draft" style={styles.input} placeholder="Say something nice..." />
        {/* Add the Send Button here */}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, justifyContent: "flex-end", gap: 10 },
  bubble: { alignSelf: "flex-end", backgroundColor: "#dbeafe", padding: 10, borderRadius: 12 },
  count: { color: "#6b7280", textAlign: "right" },
  composer: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  const [draft, setDraft] = useState("");
  const [lastSent, setLastSent] = useState("");
  const [sentCount, setSentCount] = useState(0);

  function send() {
    setLastSent(draft);
    setSentCount((c) => c + 1);
    setDraft("");
  }

  return (
    <View style={styles.screen}>
      <Text testID="last" style={styles.bubble}>Last message: {lastSent}</Text>
      <Text testID="count" style={styles.count}>Sent: {sentCount}</Text>
      <View style={styles.composer}>
        <TextInput
          testID="draft"
          style={styles.input}
          placeholder="Say something nice..."
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
        />
        <Button testID="send" title="Send" onPress={send} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, justifyContent: "flex-end", gap: 10 },
  bubble: { alignSelf: "flex-end", backgroundColor: "#dbeafe", padding: 10, borderRadius: 12 },
  count: { color: "#6b7280", textAlign: "right" },
  composer: { flexDirection: "row", gap: 8, alignItems: "center" },
  input: { flex: 1, borderWidth: 1, borderColor: "#d1d5db", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
});
=== tests
expr | Sending shows the message | (await type(tid("draft"), "See you at 6!"), await press(tid("send")), text(tid("last")) === "Last message: See you at 6!")
expr | The input is cleared after sending | (await type(tid("draft"), "On my way"), await press(tid("send")), $(tid("draft")).value === "")
expr | Two sends count 2 and show the latest | (await type(tid("draft"), "Hi"), await press(tid("send")), await type(tid("draft"), "Bye"), await press(tid("send")), text(tid("count")) === "Sent: 2" && text(tid("last")) === "Last message: Bye")
expr | The button is titled Send | text(tid("send")) === "Send"
code | Uses onSubmitEditing | /onSubmitEditing=\{/
