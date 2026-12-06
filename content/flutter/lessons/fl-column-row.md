---
title: Column, Row, and Alignment
kind: theory_practice
xp: 10
---
=== theory
Use `Column` to stack widgets vertically and `Row` to place them side by side. Both take a `children: [...]` list and two alignment properties:
- `mainAxisAlignment`: aligns along the primary direction (vertical for `Column`, horizontal for `Row`), e.g. `MainAxisAlignment.spaceBetween` or `MainAxisAlignment.center`.
- `crossAxisAlignment`: aligns across the perpendicular direction, e.g. `CrossAxisAlignment.start` or `CrossAxisAlignment.center`.

```dart
Column(
  crossAxisAlignment: CrossAxisAlignment.start,
  children: [
    Text('Profile'),
    Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [Text('XP'), Text('120')],
    ),
  ],
)
```
=== task
Build a summary layout inside `Scaffold.body`:
1. A `Column` with `crossAxisAlignment: CrossAxisAlignment.start`
2. First child: `Text('Daily Summary', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold))`
3. Second child: a `Row` with `mainAxisAlignment: MainAxisAlignment.spaceBetween` containing `Text('Lessons')` and `Text('4 / 10')`
=== hint
Put `Text('Daily Summary', ...)` and `Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [Text('Lessons'), Text('4 / 10')])` inside `Column(crossAxisAlignment: CrossAxisAlignment.start, children: [...])`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Layout')),
        body: Column(
          // Add crossAxisAlignment and children here
          children: [],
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
        appBar: AppBar(title: Text('Layout')),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Daily Summary',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Lessons'),
                Text('4 / 10'),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
=== tests
expr | Renders Column with CrossAxisAlignment.start | $el("[data-widget='Column']").style.alignItems === "flex-start"
expr | Renders Row with MainAxisAlignment.spaceBetween | $el("[data-widget='Row']").style.justifyContent === "space-between"
expr | Shows Daily Summary, Lessons, and 4 / 10 | $text().includes("Daily Summary") && $text().includes("Lessons") && $text().includes("4 / 10")
