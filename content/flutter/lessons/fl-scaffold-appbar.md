---
title: Scaffold and AppBar
kind: theory_practice
xp: 10
---
=== theory
`Scaffold` gives a screen standard Material structure: a top `AppBar`, a main `body`, and optional floating buttons.

```dart
MaterialApp(
  home: Scaffold(
    appBar: AppBar(title: Text('My App')),
    body: Center(
      child: Text('Screen body'),
    ),
  ),
)
```

Putting `Scaffold` inside `MaterialApp(home: ...)` is the standard skeleton for almost every Flutter page.
=== task
Update `lib/main.dart` so `MaterialApp.home` is a `Scaffold` with:
1. `appBar`: `AppBar` whose `title` is `Text('Quest Hub')`
2. `body`: `Center` containing `Text('Ready to build!')`
=== hint
Pass `appBar: AppBar(title: Text('Quest Hub'))` and `body: Center(child: Text('Ready to build!'))` to `Scaffold(...)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      // Replace Text with a Scaffold containing an AppBar and Center body
      home: Text('Placeholder'),
    ),
  );
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Quest Hub')),
        body: Center(
          child: Text('Ready to build!'),
        ),
      ),
    ),
  );
}
=== tests
expr | Renders Scaffold and AppBar | $exists("[data-widget='Scaffold']") && $exists("[data-widget='AppBar']")
expr | Displays AppBar title Quest Hub | $el("[data-widget='AppBar']").textContent.includes("Quest Hub")
expr | Displays body text Ready to build! | $el("[data-role='scaffold-body']").textContent.includes("Ready to build!")
