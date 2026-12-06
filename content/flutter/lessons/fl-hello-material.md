---
title: Hello, MaterialApp
kind: theory_practice
xp: 10
---
=== theory
Every Flutter app starts in `void main()` by calling `runApp(...)` with a root widget. `MaterialApp` sets up Material styling and renders the `home` widget:

```dart
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Center(
        child: Text('Hello, Flutter!'),
      ),
    ),
  );
}
```

`Center` positions its single `child` in the middle of the screen, and `Text` displays a string.
=== task
In `lib/main.dart`, pass a `MaterialApp` to `runApp(...)` whose `home` is a `Center` containing a `Text` widget that displays `'Hello, Flutter!'`.
=== hint
Wrap `Text('Hello, Flutter!')` inside `Center(child: ...)` and pass that to `MaterialApp(home: ...)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  // Call runApp with MaterialApp, Center, and Text('Hello, Flutter!')
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Center(
        child: Text('Hello, Flutter!'),
      ),
    ),
  );
}
=== tests
expr | Renders MaterialApp with Hello, Flutter! | $exists("[data-widget='MaterialApp']") && $text().includes("Hello, Flutter!")
expr | Wraps Text inside a centered container | $exists("[data-widget='Text']") && $html().includes("justify-content")
code | Calls runApp with MaterialApp | /\brunApp\s*\(\s*MaterialApp\s*\(/
