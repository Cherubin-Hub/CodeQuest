---
title: TextField and TextEditingController
kind: theory_practice
xp: 10
---
=== theory
To read and clear text entered into a `TextField`, attach a `TextEditingController`:

```dart
final _controller = TextEditingController();

TextField(
  controller: _controller,
  decoration: InputDecoration(hintText: 'Enter name'),
)
```

Read `_controller.text` inside a button's `onPressed`, update state with `setState`, and call `_controller.clear()` to reset the input.
=== task
Build a `GreeterPage` (`StatefulWidget`) with:
1. A `TextEditingController` named `_controller` and `String greeting = 'No name yet'`
2. A `TextField` with `controller: _controller` and `decoration: InputDecoration(hintText: 'Your name')`
3. An `ElevatedButton` labeled `Text('Greet')` that sets `greeting = 'Hello, ${_controller.text}!'` (when trimmed text is non-empty) and calls `_controller.clear()` inside `setState`
4. `Text(greeting)` displaying the current greeting
=== hint
Use `final text = _controller.text.trim();` inside `onPressed`, then `setState(() { greeting = 'Hello, $text!'; _controller.clear(); });`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: GreeterPage()));
}

class GreeterPage extends StatefulWidget {
  @override
  State<GreeterPage> createState() => _GreeterPageState();
}

class _GreeterPageState extends State<GreeterPage> {
  final _controller = TextEditingController();
  String greeting = 'No name yet';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Greeter')),
      body: Column(
        children: [
          TextField(
            controller: _controller,
            decoration: InputDecoration(hintText: 'Your name'),
          ),
          ElevatedButton(
            onPressed: () {
              // Read _controller.text, update greeting inside setState, and clear
            },
            child: Text('Greet'),
          ),
          Text(greeting),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: GreeterPage()));
}

class GreeterPage extends StatefulWidget {
  @override
  State<GreeterPage> createState() => _GreeterPageState();
}

class _GreeterPageState extends State<GreeterPage> {
  final _controller = TextEditingController();
  String greeting = 'No name yet';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Greeter')),
      body: Column(
        children: [
          TextField(
            controller: _controller,
            decoration: InputDecoration(hintText: 'Your name'),
          ),
          ElevatedButton(
            onPressed: () {
              final name = _controller.text.trim();
              if (name.isEmpty) return;
              setState(() {
                greeting = 'Hello, $name!';
                _controller.clear();
              });
            },
            child: Text('Greet'),
          ),
          Text(greeting),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with No name yet | $text().includes("No name yet")
expr | Typing Ada and clicking Greet updates greeting and clears input | (await $type("Your name", "Ada"), await $click("Greet"), $text().includes("Hello, Ada!") && $el("input").value === "")
code | Uses TextEditingController, InputDecoration, and clear() | /TextEditingController[\s\S]*InputDecoration[\s\S]*\.clear\s*\(\)/
