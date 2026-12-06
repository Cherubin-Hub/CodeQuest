---
title: Async UI with FutureBuilder
kind: theory_practice
xp: 10
---
=== theory
`FutureBuilder` renders UI based on an asynchronous `Future`:

```dart
Future<String> loadGreeting() async {
  return 'Welcome back!';
}

FutureBuilder(
  future: loadGreeting(),
  builder: (context, snapshot) {
    if (snapshot.hasError) {
      return Text('Error: ${snapshot.error}');
    }
    if (!snapshot.hasData) {
      return Text('Loading...');
    }
    return Text(snapshot.data);
  },
)
```

Check `snapshot.hasError` and `snapshot.hasData` before reading `snapshot.data`.
=== task
Implement `loadStatus()` and `StatusScreen`:
1. `Future<String> loadStatus() async` returns `'Server Online'`.
2. Inside `Scaffold.body`, use `FutureBuilder(future: loadStatus(), builder: (context, snapshot) { ... })`:
   - If `snapshot.hasError`, return `Text('Failed')`
   - If `!snapshot.hasData`, return `Text('Loading...')`
   - Otherwise return `Text('Status: ${snapshot.data}', style: TextStyle(fontWeight: FontWeight.bold))`
=== hint
Pass `future: loadStatus()` to `FutureBuilder` and check `snapshot.hasError` and `snapshot.hasData` inside `builder`.
=== starter
import 'package:flutter/material.dart';

Future<String> loadStatus() async {
  return 'Server Online';
}

void main() {
  runApp(MaterialApp(home: StatusScreen()));
}

class StatusScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Async Status')),
      body: Center(
        // Add FutureBuilder here
        child: Text('Loading...'),
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

Future<String> loadStatus() async {
  return 'Server Online';
}

void main() {
  runApp(MaterialApp(home: StatusScreen()));
}

class StatusScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Async Status')),
      body: Center(
        child: FutureBuilder(
          future: loadStatus(),
          builder: (context, snapshot) {
            if (snapshot.hasError) {
              return Text('Failed');
            }
            if (!snapshot.hasData) {
              return Text('Loading...');
            }
            return Text(
              'Status: ${snapshot.data}',
              style: TextStyle(fontWeight: FontWeight.bold),
            );
          },
        ),
      ),
    );
  }
}
=== tests
expr | Renders resolved Future data | $text().includes("Status: Server Online")
code | Uses FutureBuilder and snapshot.hasData | /FutureBuilder\([\s\S]*snapshot\.hasData[\s\S]*snapshot\.data/
