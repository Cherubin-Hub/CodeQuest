---
title: Live Search with onChanged
kind: theory_practice
xp: 10
---
=== theory
For instant search-as-you-type, pass an `onChanged` callback to `TextField` and filter your list in `build()`:

```dart
String query = '';
final items = ['Dart', 'Flutter', 'Widgets', 'State'];

TextField(
  decoration: InputDecoration(hintText: 'Search...'),
  onChanged: (value) {
    setState(() {
      query = value;
    });
  },
)
```

Then derive `final filtered = items.where((item) => item.toLowerCase().contains(query.toLowerCase())).toList();`.
=== task
Build `SearchPage` (`StatefulWidget`) over `final topics = ['Layouts', 'Lists', 'State', 'Forms', 'Routes'];`:
1. Store `String query = '';`
2. Render a `TextField` with `decoration: InputDecoration(hintText: 'Filter topics')` and `onChanged` updating `query` inside `setState`
3. Compute `filtered` case-insensitively with `.where(...)` and display each matching topic in a `ListTile(title: Text(topic))`
=== hint
Use `for (final topic in filtered) ListTile(title: Text(topic))` inside `Column.children`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: SearchPage()));
}

class SearchPage extends StatefulWidget {
  @override
  State<SearchPage> createState() => _SearchPageState();
}

class _SearchPageState extends State<SearchPage> {
  final topics = ['Layouts', 'Lists', 'State', 'Forms', 'Routes'];
  String query = '';

  @override
  Widget build(BuildContext context) {
    final filtered = topics;
    return Scaffold(
      appBar: AppBar(title: Text('Topics')),
      body: Column(
        children: [
          TextField(
            decoration: InputDecoration(hintText: 'Filter topics'),
            onChanged: (value) {},
          ),
          for (final topic in filtered) ListTile(title: Text(topic)),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: SearchPage()));
}

class SearchPage extends StatefulWidget {
  @override
  State<SearchPage> createState() => _SearchPageState();
}

class _SearchPageState extends State<SearchPage> {
  final topics = ['Layouts', 'Lists', 'State', 'Forms', 'Routes'];
  String query = '';

  @override
  Widget build(BuildContext context) {
    final filtered = topics
        .where((t) => t.toLowerCase().contains(query.toLowerCase()))
        .toList();
    return Scaffold(
      appBar: AppBar(title: Text('Topics')),
      body: Column(
        children: [
          TextField(
            decoration: InputDecoration(hintText: 'Filter topics'),
            onChanged: (value) {
              setState(() {
                query = value;
              });
            },
          ),
          for (final topic in filtered) ListTile(title: Text(topic)),
        ],
      ),
    );
  }
}
=== tests
expr | Initially shows all 5 topics | $els("[data-widget='ListTile']").length === 5
expr | Typing li filters down to Lists | (await $type("Filter topics", "li"), $els("[data-widget='ListTile']").length === 1 && $text().includes("Lists"))
expr | Clearing filter restores all 5 topics | (await $type("Filter topics", ""), $els("[data-widget='ListTile']").length === 5)
code | Uses onChanged and where filtering | /\.where\s*\([\s\S]*onChanged:/
