---
title: Custom Props, widget, and initState
kind: theory_practice
xp: 10
---
=== theory
Both `StatelessWidget` and `StatefulWidget` accept constructor parameters (`final` fields). Inside a `State<T>` class:
- Read configuration from the widget via `widget.propName`.
- Use `initState()` to initialize mutable state once when the widget mounts:

```dart
class StepCounter extends StatefulWidget {
  final String label;
  final int initialValue;
  const StepCounter({super.key, required this.label, this.initialValue = 0});

  @override
  State<StepCounter> createState() => _StepCounterState();
}

class _StepCounterState extends State<StepCounter> {
  int count = 0;

  @override
  void initState() {
    count = widget.initialValue;
  }
  ...
}
```
=== task
Create `GoalCounter` (`StatefulWidget`) with `final String title;` (`required`) and `final int startAt;` (default `5`):
1. In `_GoalCounterState.initState()`, set `count = widget.startAt;`.
2. Render a `Card` with a `Row(mainAxisAlignment: MainAxisAlignment.spaceBetween)` showing `Text('${widget.title}: $count')` and an `ElevatedButton` labeled `Text('Bump')` that increments `count`.
3. In `main()`, render `GoalCounter(title: 'Water', startAt: 3)` inside `Scaffold.body`.
=== hint
Initialize `count = widget.startAt;` inside `void initState()`, and reference `widget.title` inside `build()`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Goals')),
        body: GoalCounter(title: 'Water', startAt: 3),
      ),
    ),
  );
}

class GoalCounter extends StatefulWidget {
  final String title;
  final int startAt;

  const GoalCounter({super.key, required this.title, this.startAt = 5});

  @override
  State<GoalCounter> createState() => _GoalCounterState();
}

class _GoalCounterState extends State<GoalCounter> {
  int count = 0;

  @override
  void initState() {
    // Initialize count from widget.startAt
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          // Show '${widget.title}: $count' and Bump button
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Goals')),
        body: GoalCounter(title: 'Water', startAt: 3),
      ),
    ),
  );
}

class GoalCounter extends StatefulWidget {
  final String title;
  final int startAt;

  const GoalCounter({super.key, required this.title, this.startAt = 5});

  @override
  State<GoalCounter> createState() => _GoalCounterState();
}

class _GoalCounterState extends State<GoalCounter> {
  int count = 0;

  @override
  void initState() {
    count = widget.startAt;
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text('${widget.title}: $count'),
          ElevatedButton(
            onPressed: () => setState(() => count++),
            child: Text('Bump'),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Initializes from widget.startAt as Water: 3 | $text().includes("Water: 3")
expr | Clicking Bump increments count to Water: 4 | (await $click("Bump"), $text().includes("Water: 4"))
code | Uses initState and widget.startAt | /initState\s*\([\s\S]*widget\.startAt/
