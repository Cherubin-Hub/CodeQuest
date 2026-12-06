---
title: Styling Text with TextStyle
kind: theory_practice
xp: 10
---
=== theory
Pass a `TextStyle` to `Text`'s `style` named parameter to control size, weight, and color:

```dart
Text(
  'Daily Streak',
  style: TextStyle(
    fontSize: 24,
    fontWeight: FontWeight.bold,
    color: Colors.indigo,
  ),
)
```

Common values include `FontWeight.bold`, `FontWeight.w600`, and `Colors.blue`, `Colors.indigo`, `Colors.grey`, `Colors.teal`.
=== task
Inside `Scaffold.body`, wrap a `Center` around a `Text` displaying `'Flutter 3'` styled with:
- `fontSize: 28`
- `fontWeight: FontWeight.bold`
- `color: Colors.blue`
=== hint
Set `style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: Colors.blue)` on `Text('Flutter 3', ...)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Typography')),
        body: Center(
          child: Text('Flutter 3'),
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
        appBar: AppBar(title: Text('Typography')),
        body: Center(
          child: Text(
            'Flutter 3',
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              color: Colors.blue,
            ),
          ),
        ),
      ),
    ),
  );
}
=== tests
expr | Renders styled Flutter 3 text | (() => { const t = Array.from($els("[data-widget='Text']")).find(el => el.textContent === "Flutter 3"); return !!t && t.style.fontSize === "28px" && t.style.fontWeight === "700" && !!t.style.color; })()
code | Uses TextStyle with FontWeight.bold and Colors.blue | /TextStyle\([\s\S]*fontSize:\s*28[\s\S]*FontWeight\.bold[\s\S]*Colors\.blue/
