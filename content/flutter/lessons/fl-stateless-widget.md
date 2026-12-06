---
title: Custom StatelessWidget
kind: theory_practice
xp: 10
---
=== theory
Instead of putting your entire UI inside `main()`, extract reusable screens and components as subclasses of `StatelessWidget`:

```dart
class WelcomeBanner extends StatelessWidget {
  const WelcomeBanner({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.all(14),
      color: Colors.blue,
      child: Text('Welcome!', style: TextStyle(color: Colors.white)),
    );
  }
}
```

Every `StatelessWidget` overrides `Widget build(BuildContext context)` and returns its widget tree.
=== task
Extract a `WelcomeCard` (`StatelessWidget`) and render it inside `MaterialApp(home: Scaffold(appBar: AppBar(title: Text('Widgets')), body: WelcomeCard()))`:
1. `WelcomeCard` extends `StatelessWidget` with `const WelcomeCard({super.key});`.
2. Its `build` method returns a `Padding(padding: EdgeInsets.all(16), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [...]))` containing:
   - `Text('Hello, Builder!', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold))`
   - `SizedBox(height: 6)`
   - `Text('Reusable widgets keep UIs clean.')`
=== hint
Define `class WelcomeCard extends StatelessWidget` with `@override Widget build(BuildContext context)` and pass `WelcomeCard()` to `Scaffold(body: ...)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Widgets')),
        body: Center(child: Text('Replace with WelcomeCard')),
      ),
    ),
  );
}

// Define WelcomeCard extends StatelessWidget here
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: Text('Widgets')),
        body: WelcomeCard(),
      ),
    ),
  );
}

class WelcomeCard extends StatelessWidget {
  const WelcomeCard({super.key});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Hello, Builder!',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          SizedBox(height: 6),
          Text('Reusable widgets keep UIs clean.'),
        ],
      ),
    );
  }
}
=== tests
expr | Renders WelcomeCard headline and subtitle | $text().includes("Hello, Builder!") && $text().includes("Reusable widgets keep UIs clean.")
code | Defines a StatelessWidget subclass named WelcomeCard | /class\s+WelcomeCard\s+extends\s+StatelessWidget[\s\S]*Widget\s+build\s*\(/
