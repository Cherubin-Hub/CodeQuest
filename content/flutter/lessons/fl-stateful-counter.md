---
title: StatefulWidget and setState
kind: theory_practice
xp: 10
---
=== theory
When UI needs to change in response to user actions, extend `StatefulWidget` and pair it with a `State<T>` class:

```dart
class CounterPage extends StatefulWidget {
  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      onPressed: () {
        setState(() {
          count++;
        });
      },
      child: Text('Count: $count'),
    );
  }
}
```

Always mutate state fields inside `setState(() { ... })` so Flutter schedules a rebuild.
=== task
Create a `CounterPage` (`StatefulWidget`) inside `MaterialApp(home: ...)` with a `Scaffold` (`AppBar` title `'Counter'`) and body containing:
1. A state integer `count` starting at `0`
2. A `Column` displaying `Text('Count: $count')` and an `ElevatedButton` labeled `Text('Increment')` that increments `count` inside `setState`
=== hint
Define `class CounterPage extends StatefulWidget` with `createState() => _CounterPageState();`, then update `count++` inside `setState(() { count++; });`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: CounterPage()));
}

class CounterPage extends StatefulWidget {
  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Counter')),
      body: Column(
        children: [
          Text('Count: $count'),
          ElevatedButton(
            onPressed: () {
              // Increment count inside setState
            },
            child: Text('Increment'),
          ),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: CounterPage()));
}

class CounterPage extends StatefulWidget {
  @override
  State<CounterPage> createState() => _CounterPageState();
}

class _CounterPageState extends State<CounterPage> {
  int count = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Counter')),
      body: Column(
        children: [
          Text('Count: $count'),
          ElevatedButton(
            onPressed: () {
              setState(() {
                count++;
              });
            },
            child: Text('Increment'),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts at Count: 0 | $text().includes("Count: 0")
expr | Clicking Increment updates Count to 1 and 2 | (await $click("Increment"), $text().includes("Count: 1")) && (await $click("Increment"), $text().includes("Count: 2"))
code | Uses StatefulWidget and setState | /extends\s+StatefulWidget[\s\S]*\bsetState\s*\(/
