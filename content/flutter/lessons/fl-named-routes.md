---
title: Named Routes with pushNamed
kind: theory_practice
xp: 10
---
=== theory
Instead of constructing `MaterialPageRoute` inline everywhere, you can register named routes on `MaterialApp`:

```dart
MaterialApp(
  initialRoute: '/',
  routes: {
    '/': (context) => HomeScreen(),
    '/profile': (context) => ProfileScreen(),
  },
)
```

Then navigate using `Navigator.pushNamed(context, '/profile');`.
=== task
Configure `MaterialApp` with `initialRoute: '/'` and `routes` mapping `'/'` to `HomeScreen()` and `'/settings'` to `SettingsScreen()`:
1. `HomeScreen` has `AppBar(title: Text('Dashboard'))` and an `ElevatedButton` labeled `Text('Settings')` that calls `Navigator.pushNamed(context, '/settings')`.
2. `SettingsScreen` has `AppBar(title: Text('Settings'))` and `Text('Preferences')` plus a `TextButton` labeled `Text('Close')` that calls `Navigator.pop(context)`.
=== hint
Use a Dart map for `routes`: `{'/': (context) => HomeScreen(), '/settings': (context) => SettingsScreen()}` and call `Navigator.pushNamed(context, '/settings')`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(
    MaterialApp(
      // Add initialRoute and routes here
      home: HomeScreen(),
    ),
  );
}

class HomeScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Dashboard')),
      body: ElevatedButton(
        onPressed: () {
          // Navigate to /settings
        },
        child: Text('Settings'),
      ),
    );
  }
}

class SettingsScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Settings')),
      body: Column(
        children: [
          Text('Preferences'),
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Close'),
          ),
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
      initialRoute: '/',
      routes: {
        '/': (context) => HomeScreen(),
        '/settings': (context) => SettingsScreen(),
      },
    ),
  );
}

class HomeScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Dashboard')),
      body: ElevatedButton(
        onPressed: () {
          Navigator.pushNamed(context, '/settings');
        },
        child: Text('Settings'),
      ),
    );
  }
}

class SettingsScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Settings')),
      body: Column(
        children: [
          Text('Preferences'),
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Close'),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts at initialRoute / | $route() === "/" && $text().includes("Dashboard")
expr | pushNamed navigates to /settings and Close pops back | (await $click("Settings"), $route() === "/settings" && $text().includes("Preferences")) && (await $click("Close"), $route() === "/")
code | Uses initialRoute, routes map, and pushNamed | /initialRoute:\s*['"]\/['"][\s\S]*routes:[\s\S]*Navigator\.pushNamed/
