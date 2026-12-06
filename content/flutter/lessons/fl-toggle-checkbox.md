---
title: Switch and Checkbox Toggles
kind: theory_practice
xp: 10
---
=== theory
Boolean settings use `Switch` or `Checkbox`. Both take `value` (a `bool`) and `onChanged` (called with the new `bool`):

```dart
bool darkMode = false;

Switch(
  value: darkMode,
  onChanged: (val) {
    setState(() {
      darkMode = val;
    });
  },
)
```

`Checkbox(value: accepted, onChanged: (val) { ... })` works the same way for task completion or form agreements.
=== task
Build `SettingsPage` (`StatefulWidget`) with two booleans (`notifications = false`, `agreeTerms = false`):
1. A `Row` with `Text('Notifications')` and a `Switch` wired to `notifications`
2. A `Row` with `Text('Accept Terms')` and a `Checkbox` wired to `agreeTerms`
3. A status `Text`: `'Alerts: ${notifications ? "ON" : "OFF"} | Terms: ${agreeTerms ? "YES" : "NO"}'`
=== hint
Pass `value: notifications` and `onChanged: (v) => setState(() => notifications = v)` to `Switch`, and similarly for `Checkbox`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: SettingsPage()));
}

class SettingsPage extends StatefulWidget {
  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  bool notifications = false;
  bool agreeTerms = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Settings')),
      body: Column(
        children: [
          Row(
            children: [
              Text('Notifications'),
              Switch(value: notifications, onChanged: (v) {}),
            ],
          ),
          Row(
            children: [
              Text('Accept Terms'),
              Checkbox(value: agreeTerms, onChanged: (v) {}),
            ],
          ),
          Text('Alerts: ${notifications ? "ON" : "OFF"} | Terms: ${agreeTerms ? "YES" : "NO"}'),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: SettingsPage()));
}

class SettingsPage extends StatefulWidget {
  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  bool notifications = false;
  bool agreeTerms = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Settings')),
      body: Column(
        children: [
          Row(
            children: [
              Text('Notifications'),
              Switch(
                value: notifications,
                onChanged: (v) => setState(() => notifications = v),
              ),
            ],
          ),
          Row(
            children: [
              Text('Accept Terms'),
              Checkbox(
                value: agreeTerms,
                onChanged: (v) => setState(() => agreeTerms = v),
              ),
            ],
          ),
          Text('Alerts: ${notifications ? "ON" : "OFF"} | Terms: ${agreeTerms ? "YES" : "NO"}'),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with Alerts OFF and Terms NO | $text().includes("Alerts: OFF | Terms: NO")
expr | Toggling Switch updates Alerts to ON | (await $click("[data-widget='Switch']"), $text().includes("Alerts: ON | Terms: NO"))
expr | Toggling Checkbox updates Terms to YES | (await $click("[data-widget='Checkbox']"), $text().includes("Alerts: OFF | Terms: YES"))
code | Uses Switch and Checkbox with onChanged | /\bSwitch\b[\s\S]*\bCheckbox\b/
