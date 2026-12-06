---
title: Card, ListTile, and Divider
kind: theory_practice
xp: 10
---
=== theory
`Card` wraps content in an elevated rounded panel, while `ListTile` formats a standard Material row with `leading`, `title`, `subtitle`, and `trailing` slots. Use `Divider()` to draw a crisp horizontal separator:

```dart
Card(
  child: Column(
    children: [
      ListTile(
        leading: Icon(Icons.email),
        title: Text('Inbox'),
        subtitle: Text('3 unread messages'),
        trailing: Text('Now'),
      ),
      Divider(),
      ListTile(title: Text('Archive')),
    ],
  ),
)
```
=== task
Inside `Scaffold.body`, build a `Card` containing a `Column` with:
1. A `ListTile` with `title: Text('Flutter Docs')`, `subtitle: Text('Official widget catalog')`, `trailing: Text('v3')`
2. A `Divider()`
3. A second `ListTile` with `title: Text('Dart Tour')`, `subtitle: Text('Language fundamentals')`, `trailing: Text('New')`
=== hint
Put both `ListTile` widgets and `Divider()` inside `Card(child: Column(children: [...]))`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Resources')),
        body: Card(
          child: Column(
            children: [
              // Add two ListTiles separated by a Divider
            ],
          ),
        ),
      ),
    ),
  );
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Resources')),
        body: Card(
          child: Column(
            children: [
              ListTile(
                title: Text('Flutter Docs'),
                subtitle: Text('Official widget catalog'),
                trailing: Text('v3'),
              ),
              Divider(),
              ListTile(
                title: Text('Dart Tour'),
                subtitle: Text('Language fundamentals'),
                trailing: Text('New'),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}
=== tests
expr | Renders Card with two ListTiles and a Divider | $exists("[data-widget='Card']") && $els("[data-widget='ListTile']").length === 2 && $exists("hr")
expr | Displays titles, subtitles, and trailing labels | $text().includes("Flutter Docs") && $text().includes("Official widget catalog") && $text().includes("Dart Tour") && $text().includes("New")
