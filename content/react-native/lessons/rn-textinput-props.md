---
title: Useful TextInput Props
kind: theory_practice
---
=== theory
`TextInput` has props that shape what the user can type and which keyboard pops up:

```jsx
<TextInput placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
<TextInput placeholder="PIN" secureTextEntry maxLength={4} keyboardType="number-pad" />
<TextInput placeholder="Trip notes..." multiline numberOfLines={4} />
```

| Prop | What it does |
|---|---|
| `placeholder` | grey hint text shown while empty |
| `maxLength` | stops typing after that many characters |
| `secureTextEntry` | hides the text with dots, for passwords |
| `multiline` | allows several lines (on the web it becomes a `<textarea>`) |
| `keyboardType` | which phone keyboard opens: `"numeric"`, `"email-address"`, `"phone-pad"`... |
| `autoCapitalize` | `"none"`, `"sentences"`, `"words"`, `"characters"` |

`keyboardType` only matters on a real phone; in the browser **Preview** you'll still type on your normal keyboard.
=== task
Finish a travel sign-up form. Keep each `TextInput` controlled (state + `onChangeText`) and add these props:

1. `testID="email"`: placeholder `Email address`, `keyboardType="email-address"`, `autoCapitalize="none"`.
2. `testID="password"`: placeholder `Password`, `secureTextEntry`.
3. `testID="code"`: placeholder `Trip code`, `maxLength={6}`.
4. `testID="notes"`: placeholder `Anything we should know?`, `multiline`.
=== hint
Props without a value like `secureTextEntry` and `multiline` mean `true`. Write `maxLength={6}` with braces because it's a number.
=== starter
import { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>✈️ Join the trip</Text>
      <TextInput testID="email" style={styles.input} value={email} onChangeText={setEmail} />
      <TextInput testID="password" style={styles.input} value={password} onChangeText={setPassword} />
      <TextInput testID="code" style={styles.input} value={code} onChangeText={setCode} />
      <TextInput testID="notes" style={[styles.input, styles.notes]} value={notes} onChangeText={setNotes} />
      <Text testID="summary">Code: {code}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 10 },
  notes: { height: 90 },
});
=== solution
import { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>✈️ Join the trip</Text>
      <TextInput
        testID="email"
        style={styles.input}
        placeholder="Email address"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        testID="password"
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <TextInput
        testID="code"
        style={styles.input}
        placeholder="Trip code"
        maxLength={6}
        value={code}
        onChangeText={setCode}
      />
      <TextInput
        testID="notes"
        style={[styles.input, styles.notes]}
        placeholder="Anything we should know?"
        multiline
        value={notes}
        onChangeText={setNotes}
      />
      <Text testID="summary">Code: {code}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, gap: 10 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, padding: 10 },
  notes: { height: 90 },
});
=== tests
expr | All four placeholders are set | $(tid("email")).getAttribute("placeholder") === "Email address" && $(tid("password")).getAttribute("placeholder") === "Password" && $(tid("code")).getAttribute("placeholder") === "Trip code" && $(tid("notes")).getAttribute("placeholder") === "Anything we should know?"
expr | The password is hidden | $(tid("password")).getAttribute("type") === "password"
expr | The trip code allows at most 6 characters | $(tid("code")).getAttribute("maxlength") === "6"
expr | The notes box is multiline | $(tid("notes")).tagName === "TEXTAREA"
code | Email uses the email keyboard | /keyboardType=["']email-address["']/
