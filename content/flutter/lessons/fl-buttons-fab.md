---
title: Material Buttons and FloatingActionButton
kind: theory_practice
xp: 10
---
=== theory
Flutter provides distinct Material button styles for different emphasis levels:
- `ElevatedButton`: primary filled action (`onPressed`, `child`)
- `OutlinedButton`: secondary bordered action (`onPressed`, `child`)
- `TextButton`: low-emphasis inline link/reset (`onPressed`, `child`)
- `IconButton`: compact icon trigger (`icon: Icon(Icons.remove)`, `onPressed`)
- `FloatingActionButton`: primary circular action anchored to `Scaffold(floatingActionButton: ...)`
=== task
Build `ScorePage` (`StatefulWidget`) with `int score = 0;`:
1. `Scaffold` with `appBar: AppBar(title: Text('Scoreboard'))`
2. `floatingActionButton`: `FloatingActionButton(onPressed: () { ... }, child: Icon(Icons.add))` that adds `1` to `score`
3. `body`: a `Column` showing `Text('Score: $score')` and a `Row` containing:
   - `ElevatedButton` labeled `Text('+5')` that adds `5`
   - `OutlinedButton` labeled `Text('-1')` that subtracts `1` (down to `0` minimum)
   - `TextButton` labeled `Text('Reset')` that resets `score` to `0`
=== hint
Remember to wrap every mutation of `score` inside `setState(() { ... });`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: ScorePage()));
}

class ScorePage extends StatefulWidget {
  @override
  State<ScorePage> createState() => _ScorePageState();
}

class _ScorePageState extends State<ScorePage> {
  int score = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Scoreboard')),
      // Add floatingActionButton here
      body: Column(
        children: [
          Text('Score: $score'),
          Row(
            children: [
              // Add ElevatedButton('+5'), OutlinedButton('-1'), TextButton('Reset')
            ],
          ),
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: ScorePage()));
}

class ScorePage extends StatefulWidget {
  @override
  State<ScorePage> createState() => _ScorePageState();
}

class _ScorePageState extends State<ScorePage> {
  int score = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Scoreboard')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => score++),
        child: Icon(Icons.add),
      ),
      body: Column(
        children: [
          Text('Score: $score'),
          Row(
            children: [
              ElevatedButton(
                onPressed: () => setState(() => score += 5),
                child: Text('+5'),
              ),
              OutlinedButton(
                onPressed: () => setState(() {
                  if (score > 0) score--;
                }),
                child: Text('-1'),
              ),
              TextButton(
                onPressed: () => setState(() => score = 0),
                child: Text('Reset'),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts at Score: 0 | $text().includes("Score: 0")
expr | Buttons and FAB update and reset score | (await $click("[data-widget='ElevatedButton']"), $text().includes("Score: 5")) && (await $click("[data-widget='FloatingActionButton']"), $text().includes("Score: 6")) && (await $click("[data-widget='OutlinedButton']"), $text().includes("Score: 5")) && (await $click("Reset"), $text().includes("Score: 0"))
code | Uses FloatingActionButton, ElevatedButton, OutlinedButton, and TextButton | /FloatingActionButton[\s\S]*ElevatedButton[\s\S]*OutlinedButton[\s\S]*TextButton/
