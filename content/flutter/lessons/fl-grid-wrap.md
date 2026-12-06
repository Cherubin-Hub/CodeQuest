---
title: GridView.count, Wrap, and Stack
kind: theory_practice
xp: 10
---
=== theory
Beyond `Column` and `Row`, Flutter offers three versatile multi-child layouts:
- `GridView.count(crossAxisCount: 2, children: [...])`: lays out children in a fixed-column grid.
- `Wrap(spacing: 8, children: [...])`: flows children horizontally and wraps onto the next line automatically (great for `Chip` tags).
- `Stack(children: [...])`: layers children on top of each other.
=== task
Inside `Scaffold.body`, build a `Column` with:
1. A `Wrap(spacing: 8, children: [...])` containing three `Chip`s: `'UI'`, `'Dart'`, and `'Mobile'`
2. A `Stack` containing `Container(padding: EdgeInsets.all(12), color: Colors.amber, child: Text('Featured'))`
3. A `GridView.count(crossAxisCount: 2, children: [...])` containing 4 `Card` widgets with `Text('Card 1')` through `Text('Card 4')`
=== hint
Pass `crossAxisCount: 2` to `GridView.count(...)` and `spacing: 8` to `Wrap(...)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Layouts')),
        body: Column(
          children: [
            // Add Wrap, Stack, and GridView.count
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
        appBar: AppBar(title: Text('Layouts')),
        body: Column(
          children: [
            Wrap(
              spacing: 8,
              children: [
                Chip(label: Text('UI')),
                Chip(label: Text('Dart')),
                Chip(label: Text('Mobile')),
              ],
            ),
            Stack(
              children: [
                Container(
                  padding: EdgeInsets.all(12),
                  color: Colors.amber,
                  child: Text('Featured'),
                ),
              ],
            ),
            GridView.count(
              crossAxisCount: 2,
              children: [
                Card(child: Text('Card 1')),
                Card(child: Text('Card 2')),
                Card(child: Text('Card 3')),
                Card(child: Text('Card 4')),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}
=== tests
expr | Renders Wrap, Stack, and 4 Cards in a 2-column GridView | $exists("[data-widget='Wrap']") && $exists("[data-widget='Stack']") && $els("[data-widget='Card']").length === 4 && $html().includes("repeat(2")
expr | Displays chips, Featured banner, and Card 1..4 | $text().includes("UI") && $text().includes("Featured") && $text().includes("Card 1") && $text().includes("Card 4")
code | Uses GridView.count, Wrap, and Stack | /Wrap\([\s\S]*Stack\([\s\S]*GridView\.count\(/
