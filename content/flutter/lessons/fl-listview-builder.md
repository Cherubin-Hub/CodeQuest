---
title: Dynamic Lists with ListView.builder
kind: theory_practice
xp: 10
---
=== theory
When rendering a list of data items, use `ListView.builder` so Flutter builds rows dynamically from `itemCount` and `itemBuilder`:

```dart
final tasks = ['Buy milk', 'Write Dart', 'Ship app'];

ListView.builder(
  itemCount: tasks.length,
  itemBuilder: (context, index) {
    return ListTile(
      leading: CircleAvatar(child: Text('${index + 1}')),
      title: Text(tasks[index]),
    );
  },
)
```

`itemBuilder` runs once for each index from `0` to `itemCount - 1`.
=== task
Given `final languages = ['Dart', 'Flutter', 'Kotlin', 'Swift'];`:
Inside `Scaffold.body`, render a `ListView.builder` with:
- `itemCount: languages.length`
- `itemBuilder` returning a `ListTile` for each item with:
  - `leading: CircleAvatar(child: Text('${index + 1}'))`
  - `title: Text(languages[index])`
=== hint
Return `ListTile(leading: CircleAvatar(child: Text('${index + 1}')), title: Text(languages[index]))` from `itemBuilder: (context, index) { ... }`.
=== starter
import 'package:flutter/material.dart';

void main() {
  final languages = ['Dart', 'Flutter', 'Kotlin', 'Swift'];

  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Languages')),
        // Replace SizedBox with ListView.builder
        body: SizedBox(),
      ),
    ),
  );
}
=== solution
import 'package:flutter/material.dart';

void main() {
  final languages = ['Dart', 'Flutter', 'Kotlin', 'Swift'];

  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Languages')),
        body: ListView.builder(
          itemCount: languages.length,
          itemBuilder: (context, index) {
            return ListTile(
              leading: CircleAvatar(child: Text('${index + 1}')),
              title: Text(languages[index]),
            );
          },
        ),
      ),
    ),
  );
}
=== tests
expr | Renders ListView with 4 ListTile rows | $exists("[data-widget='ListView']") && $els("[data-widget='ListTile']").length === 4
expr | Displays numbered items Dart through Swift | $text().includes("1") && $text().includes("Dart") && $text().includes("4") && $text().includes("Swift")
code | Uses ListView.builder with itemCount and itemBuilder | /ListView\.builder\([\s\S]*itemCount:[\s\S]*itemBuilder:/
