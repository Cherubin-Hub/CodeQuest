---
title: Container, Padding, and BoxDecoration
kind: theory_practice
xp: 10
---
=== theory
`Padding` adds breathing room around a child using `EdgeInsets`:
- `EdgeInsets.all(16)` — 16px on every side
- `EdgeInsets.symmetric(horizontal: 14, vertical: 10)` — horizontal and vertical pairs
- `EdgeInsets.only(top: 8, left: 12)` — specific sides

`Container` combines padding, margin, dimensions (`width`, `height`), and visual styling via `BoxDecoration`:

```dart
Padding(
  padding: EdgeInsets.all(16),
  child: Container(
    padding: EdgeInsets.symmetric(horizontal: 14, vertical: 10),
    decoration: BoxDecoration(
      color: Colors.teal,
      borderRadius: BorderRadius.circular(12),
    ),
    child: Text('Pro Badge', style: TextStyle(color: Colors.white)),
  ),
)
```
=== task
Inside `Scaffold.body`, wrap a `Padding` (`EdgeInsets.all(16)`) around a `Container` with:
- `padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12)`
- `decoration: BoxDecoration(color: Colors.teal, borderRadius: BorderRadius.circular(12))`
- `child: Text('Active Plan', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold))`
=== hint
Remember not to pass `color` directly to `Container` when you already set `color` inside `BoxDecoration`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Boxes')),
        body: Padding(
          padding: EdgeInsets.all(16),
          // Add decorated Container here
          child: Text('Active Plan'),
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
        appBar: AppBar(title: Text('Boxes')),
        body: Padding(
          padding: EdgeInsets.all(16),
          child: Container(
            padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: Colors.teal,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Text(
              'Active Plan',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold),
            ),
          ),
        ),
      ),
    ),
  );
}
=== tests
expr | Renders Container with borderRadius 12px and teal background | (() => { const c = $el("[data-widget='Container']"); return !!c && c.style.borderRadius === "12px" && !!c.style.background; })()
expr | Displays Active Plan inside Container | $el("[data-widget='Container']").textContent.includes("Active Plan")
code | Uses EdgeInsets.all and EdgeInsets.symmetric | /EdgeInsets\.all\(16\)[\s\S]*EdgeInsets\.symmetric/
