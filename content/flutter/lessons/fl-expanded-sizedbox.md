---
title: Expanded, Flexible, and SizedBox
kind: theory_practice
xp: 10
---
=== theory
Inside a `Row` or `Column`:
- `Expanded(flex: n, child: ...)` stretches a child to fill remaining space proportionally (`flex` defaults to `1`).
- `Flexible(child: ...)` allows a child to share space without forcing it to expand completely.
- `SizedBox(width: 8)` or `SizedBox(height: 12)` inserts fixed spacing between widgets (or constrains a child's size).

```dart
Row(
  children: [
    Expanded(flex: 2, child: Container(color: Colors.blue, child: Text('Main'))),
    SizedBox(width: 8),
    Expanded(flex: 1, child: Container(color: Colors.amber, child: Text('Side'))),
  ],
)
```
=== task
Create a two-column proportion bar inside `Scaffold.body` using a `Row`:
1. `Expanded(flex: 2, child: Container(padding: EdgeInsets.all(12), color: Colors.indigo, child: Text('Study 2x', style: TextStyle(color: Colors.white))))`
2. `SizedBox(width: 10)`
3. `Expanded(flex: 1, child: Container(padding: EdgeInsets.all(12), color: Colors.orange, child: Text('Break 1x', style: TextStyle(color: Colors.white))))`
=== hint
Place both `Expanded` widgets and the `SizedBox(width: 10)` inside `Row(children: [...])`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Flex Layout')),
        body: Row(
          children: [
            // Add Expanded(flex: 2), SizedBox(width: 10), and Expanded(flex: 1)
          ],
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
        appBar: AppBar(title: Text('Flex Layout')),
        body: Row(
          children: [
            Expanded(
              flex: 2,
              child: Container(
                padding: EdgeInsets.all(12),
                color: Colors.indigo,
                child: Text('Study 2x', style: TextStyle(color: Colors.white)),
              ),
            ),
            SizedBox(width: 10),
            Expanded(
              flex: 1,
              child: Container(
                padding: EdgeInsets.all(12),
                color: Colors.orange,
                child: Text('Break 1x', style: TextStyle(color: Colors.white)),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
=== tests
expr | Renders two Expanded sections with flex 2 and 1 | (() => { const row = $el("[data-widget='Row']"); return row && row.children.length === 3 && row.children[0].style.flex.startsWith("2") && row.children[1].style.width === "10px" && row.children[2].style.flex.startsWith("1"); })()
expr | Displays Study 2x and Break 1x | $text().includes("Study 2x") && $text().includes("Break 1x")
code | Uses Expanded and SizedBox | /\bExpanded\b[\s\S]*\bSizedBox\b/
