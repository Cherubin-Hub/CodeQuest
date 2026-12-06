---
title: Navigating with Navigator.push and pop
kind: theory_practice
xp: 10
---
=== theory
To move to a new screen in Flutter, call `Navigator.push` with a `MaterialPageRoute`:

```dart
Navigator.push(
  context,
  MaterialPageRoute(builder: (context) => DetailScreen()),
);
```

To return to the previous screen, call `Navigator.pop(context);`.
=== task
Build a two-screen app:
1. `HomeScreen` (`StatelessWidget`): `Scaffold` with `AppBar(title: Text('Home'))` and `ElevatedButton` labeled `Text('Open Details')` that calls `Navigator.push(context, MaterialPageRoute(builder: (context) => DetailsScreen()))`.
2. `DetailsScreen` (`StatelessWidget`): `Scaffold` with `AppBar(title: Text('Details'))` and a `Column` showing `Text('Detail View')` plus an `ElevatedButton` labeled `Text('Go Back')` that calls `Navigator.pop(context)`.
=== hint
Pass `context` to both `Navigator.push(context, MaterialPageRoute(builder: (context) => DetailsScreen()))` and `Navigator.pop(context)`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: HomeScreen()));
}

class HomeScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Home')),
      body: Center(
        child: ElevatedButton(
          onPressed: () {
            // Push DetailsScreen
          },
          child: Text('Open Details'),
        ),
      ),
    );
  }
}

class DetailsScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Details')),
      body: Column(
        children: [
          Text('Detail View'),
          ElevatedButton(
            onPressed: () {
              // Pop back to HomeScreen
            },
            child: Text('Go Back'),
          ),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: HomeScreen()));
}

class HomeScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Home')),
      body: Center(
        child: ElevatedButton(
          onPressed: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => DetailsScreen()),
            );
          },
          child: Text('Open Details'),
        ),
      ),
    );
  }
}

class DetailsScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Details')),
      body: Column(
        children: [
          Text('Detail View'),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
            },
            child: Text('Go Back'),
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts on HomeScreen | $route() === "/" && $text().includes("Open Details")
expr | Pushing opens DetailsScreen and popping returns Home | (await $click("Open Details"), $text().includes("Detail View") && $route() === "/pushed") && (await $click("Go Back"), $route() === "/" && $text().includes("Open Details"))
code | Uses Navigator.push, MaterialPageRoute, and Navigator.pop | /Navigator\.push[\s\S]*MaterialPageRoute[\s\S]*Navigator\.pop/
