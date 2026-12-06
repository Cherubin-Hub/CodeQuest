---
title: Conditional UI and Empty States
kind: theory_practice
xp: 10
---
=== theory
Inside a `Column` or `Row` `children` list, Dart supports collection `if` / `else` as well as ternary expressions:

```dart
Column(
  children: [
    if (showBanner) Text('Saved!'),
    if (items.isEmpty)
      Text('Nothing here yet')
    else
      for (final item in items) ListTile(title: Text(item)),
  ],
)
```

This lets your UI adapt cleanly between empty states, status banners, and populated lists.
=== task
Build `InboxPage` (`StatefulWidget`) with `List<String> items = ['Welcome message'];`:
1. A `Row` with two buttons:
   - `ElevatedButton` labeled `Text('Add Alert')` that appends `'Alert ${items.length + 1}'` to `items`
   - `TextButton` labeled `Text('Clear All')` that empties `items`
2. Conditionally render inside `Column`:
   - If `items.isEmpty`, render `Text('Inbox is empty')`
   - Else render `Text('Messages: ${items.length}')` and a `ListTile(title: Text(item))` for each item in `items`
=== hint
Use collection `if (items.isEmpty) Text('Inbox is empty') else ...[Text('Messages: ${items.length}'), for (final item in items) ListTile(title: Text(item))]`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: InboxPage()));
}

class InboxPage extends StatefulWidget {
  @override
  State<InboxPage> createState() => _InboxPageState();
}

class _InboxPageState extends State<InboxPage> {
  List<String> items = ['Welcome message'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Inbox')),
      body: Column(
        children: [
          Row(
            children: [
              ElevatedButton(
                onPressed: () => setState(() => items.add('Alert ${items.length + 1}')),
                child: Text('Add Alert'),
              ),
              TextButton(
                onPressed: () => setState(() => items.clear()),
                child: Text('Clear All'),
              ),
            ],
          ),
          // Add conditional empty state vs Messages count + ListTiles
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: InboxPage()));
}

class InboxPage extends StatefulWidget {
  @override
  State<InboxPage> createState() => _InboxPageState();
}

class _InboxPageState extends State<InboxPage> {
  List<String> items = ['Welcome message'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Inbox')),
      body: Column(
        children: [
          Row(
            children: [
              ElevatedButton(
                onPressed: () => setState(() => items.add('Alert ${items.length + 1}')),
                child: Text('Add Alert'),
              ),
              TextButton(
                onPressed: () => setState(() => items.clear()),
                child: Text('Clear All'),
              ),
            ],
          ),
          if (items.isEmpty)
            Text('Inbox is empty')
          else ...[
            Text('Messages: ${items.length}'),
            for (final item in items) ListTile(title: Text(item)),
          ],
        ],
      ),
    );
  }
}
=== tests
expr | Starts with 1 message and hides empty message | $text().includes("Messages: 1") && $text().includes("Welcome message") && !$text().includes("Inbox is empty")
expr | Clear All shows Inbox is empty and Add Alert restores list | (await $click("Clear All"), $text().includes("Inbox is empty") && $els("[data-widget='ListTile']").length === 0) && (await $click("Add Alert"), $text().includes("Messages: 1") && $text().includes("Alert 1"))
code | Uses collection if and isEmpty | /if\s*\(\s*items\.isEmpty\s*\)/
