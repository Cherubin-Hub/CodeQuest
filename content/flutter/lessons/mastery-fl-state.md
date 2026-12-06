---
title: Challenge: Focus Timer Controls
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `StatefulWidget`, `FloatingActionButton`, `IconButton`, `ElevatedButton`, `Switch`, and `Card` into an interactive **Focus Session Controller**.
=== task
Build `FocusControllerPage` (`StatefulWidget`) with:
- `int minutes = 25;`
- `bool deepFocus = false;`
- `bool running = false;`

Inside `Scaffold`:
1. `appBar: AppBar(title: Text('Focus Timer'))`
2. `floatingActionButton: FloatingActionButton(onPressed: ..., child: Icon(running ? Icons.close : Icons.check))` toggling `running`
3. `body` with a `Card` containing a `Column`:
   - `Text('$minutes min', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold))`
   - `Text(running ? 'Session Active' : 'Paused')`
   - A `Row` with `IconButton(icon: Icon(Icons.remove), onPressed: ...)` (decrements by 5, minimum 5) and `IconButton(icon: Icon(Icons.add), onPressed: ...)` (increments by 5)
   - A `Row` with `Text('Deep Focus')` and `Switch(value: deepFocus, onChanged: ...)` plus `Text(deepFocus ? 'DND On' : 'DND Off')`
=== hint
Note that `IconButton` takes `icon: Icon(...)` rather than `child:`. Use `setState` for each button and `Switch`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: FocusControllerPage()));
}

class FocusControllerPage extends StatefulWidget {
  @override
  State<FocusControllerPage> createState() => _FocusControllerPageState();
}

class _FocusControllerPageState extends State<FocusControllerPage> {
  int minutes = 25;
  bool deepFocus = false;
  bool running = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Focus Timer')),
      // Add FloatingActionButton and Card body controls
      body: SizedBox(),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: FocusControllerPage()));
}

class FocusControllerPage extends StatefulWidget {
  @override
  State<FocusControllerPage> createState() => _FocusControllerPageState();
}

class _FocusControllerPageState extends State<FocusControllerPage> {
  int minutes = 25;
  bool deepFocus = false;
  bool running = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Focus Timer')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => running = !running),
        child: Icon(running ? Icons.close : Icons.check),
      ),
      body: Card(
        child: Padding(
          padding: EdgeInsets.all(16),
          child: Column(
            children: [
              Text(
                '$minutes min',
                style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              ),
              Text(running ? 'Session Active' : 'Paused'),
              Row(
                children: [
                  IconButton(
                    icon: Icon(Icons.remove),
                    onPressed: () => setState(() {
                      if (minutes > 5) minutes -= 5;
                    }),
                  ),
                  IconButton(
                    icon: Icon(Icons.add),
                    onPressed: () => setState(() => minutes += 5),
                  ),
                ],
              ),
              Row(
                children: [
                  Text('Deep Focus'),
                  Switch(
                    value: deepFocus,
                    onChanged: (v) => setState(() => deepFocus = v),
                  ),
                  Text(deepFocus ? 'DND On' : 'DND Off'),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
=== tests
expr | Starts at 25 min, Paused, and DND Off | $text().includes("25 min") && $text().includes("Paused") && $text().includes("DND Off")
expr | IconButtons adjust minutes by 5 | (await $click("[data-widget='IconButton']:nth-of-type(2)"), $text().includes("30 min")) && (await $click("[data-widget='IconButton']:nth-of-type(1)"), await $click("[data-widget='IconButton']:nth-of-type(1)"), $text().includes("20 min"))
expr | FAB toggles Session Active and Switch toggles DND On | (await $click("[data-widget='FloatingActionButton']"), $text().includes("Session Active")) && (await $click("[data-widget='Switch']"), $text().includes("DND On"))
