---
title: Validating Input
kind: theory_practice
---
=== theory
Good forms tell people what's wrong *before* they hit the button. You don't need a library: just compute from state on every render.

```jsx
const [username, setUsername] = useState("");

const tooShort = username.length > 0 && username.length < 3;
const canSave = username.length >= 3;

<TextInput value={username} onChangeText={setUsername} />
{tooShort && <Text style={styles.error}>At least 3 letters, please</Text>}
<Button title="Save" onPress={save} disabled={!canSave} />
```

- `tooShort` and `canSave` are plain variables, recalculated every time the text changes. No extra state needed.
- Showing the error only when `length > 0` avoids scolding someone who hasn't typed yet.
- `disabled` greys out the `Button` and ignores presses. `Pressable` and `TouchableOpacity` take `disabled` too.

Use `.trim()` if spaces alone shouldn't count: `"   ".trim()` is `""`.
=== task
Build a plant nickname form (for a plant app 🌱):

1. The `TextInput` `testID="nickname"` is controlled by a `nickname` state.
2. Use the trimmed nickname. When it's not empty but shorter than 3 characters, show a `Text` with `testID="error"` reading `Nickname needs 3+ characters`. Otherwise render no error Text.
3. The `Button` `testID="save"` (title `Save`) is `disabled` unless the trimmed nickname has 3 or more characters.
4. The `Text` `testID="saved"` already shows the `saved` state. Make pressing Save set it to `Saved: ` plus the **trimmed** nickname, e.g. `Saved: Ferny`.
=== hint
`const clean = nickname.trim();` then `disabled={clean.length < 3}` and `{clean.length > 0 && clean.length < 3 && <Text testID="error">...</Text>}`.
=== starter
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  const [nickname, setNickname] = useState("");
  const [saved, setSaved] = useState("");

  // Work out the trimmed nickname and whether it's valid here

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌱 Name your plant</Text>
      <TextInput testID="nickname" style={styles.input} value={nickname} onChangeText={setNickname} />
      {/* Error Text here */}
      <Button testID="save" title="Save" onPress={() => setSaved("Saved: " + nickname)} />
      <Text testID="saved" style={styles.saved}>{saved}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#a3e635", borderRadius: 8, padding: 10 },
  error: { color: "#dc2626" },
  saved: { color: "#15803d", fontWeight: "600" },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet } from "react-native";

export default function App() {
  const [nickname, setNickname] = useState("");
  const [saved, setSaved] = useState("");

  const clean = nickname.trim();
  const tooShort = clean.length > 0 && clean.length < 3;
  const canSave = clean.length >= 3;

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>🌱 Name your plant</Text>
      <TextInput testID="nickname" style={styles.input} value={nickname} onChangeText={setNickname} />
      {tooShort && <Text testID="error" style={styles.error}>Nickname needs 3+ characters</Text>}
      <Button testID="save" title="Save" disabled={!canSave} onPress={() => setSaved("Saved: " + clean)} />
      <Text testID="saved" style={styles.saved}>{saved}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#a3e635", borderRadius: 8, padding: 10 },
  error: { color: "#dc2626" },
  saved: { color: "#15803d", fontWeight: "600" },
});
=== tests
expr | No error before typing | $(tid("error")) === null
expr | A short name shows the error | (await type(tid("nickname"), "Fi"), text(tid("error")) === "Nickname needs 3+ characters")
expr | Only spaces show no error and can't save | (await type(tid("nickname"), "    "), await press(tid("save")), $(tid("error")) === null && text(tid("saved")) === "")
expr | A short name can't be saved | (await type(tid("nickname"), "  Fi  "), await press(tid("save")), text(tid("saved")) === "")
expr | A valid name hides the error and saves trimmed | (await type(tid("nickname"), " Ferny "), await press(tid("save")), $(tid("error")) === null && $(tid("saved")).textContent === "Saved: Ferny")
