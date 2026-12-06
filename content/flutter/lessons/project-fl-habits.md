---
title: Final Project: Habit Tracker App
kind: project
xp: 100
gems: 25
---
=== theory
Unite everything from **Flutter Fundamentals** into a multi-file **Habit Tracker App**:
- `lib/models/habit.dart`: defines `class Habit` (`id`, `title`, `streak`, `completedToday`) with a `toggle()` method that updates `completedToday` and adjusts `streak`
- `lib/widgets/habit_tile.dart`: reusable `HabitTile` (`StatelessWidget`) displaying a `Card` with `Checkbox`, `title`, streak `Chip`, and delete `IconButton` wired via callbacks
- `lib/main.dart`: `HabitTrackerApp` + `HabitHomePage` (`StatefulWidget`) managing habits, adding new habits via `TextEditingController`, filtering completed items with a `Switch`, and showing live completion progress
=== task
Complete all three project files:
1. `lib/models/habit.dart`:
   - `class Habit` with `final int id;`, `final String title;`, `int streak;`, and `bool completedToday;` (defaulting `streak = 0`, `completedToday = false`).
   - Implement `void toggle()`: flip `completedToday = !completedToday;`, incrementing `streak++` when becoming `true` or decrementing `streak--` (never below `0`) when becoming `false`.
2. `lib/widgets/habit_tile.dart`:
   - `class HabitTile extends StatelessWidget` taking `required this.habit` (`Habit`), `required this.onToggle` (`VoidCallback`), and `required this.onDelete` (`VoidCallback`).
   - Render a `Card` containing a `Row`:
     - `Checkbox(value: habit.completedToday, onChanged: (_) => onToggle())`
     - `Expanded(child: Text(habit.title))`
     - `Chip(label: Text('${habit.streak}d'))`
     - `IconButton(icon: Icon(Icons.delete), onPressed: onDelete)`
3. `lib/main.dart`:
   - Seed `habits` with `Habit(id: 1, title: 'Drink Water', streak: 3)` and `Habit(id: 2, title: 'Read 10 Pages', streak: 5)`.
   - Wire `TextField(controller: _controller, decoration: InputDecoration(hintText: 'New habit'))` + `ElevatedButton` labeled `Text('Add Habit')` (ignores blank text, adds `Habit(id: nextId++, title: text)`, clears `_controller`).
   - Add a `Row` with `Text('Hide Completed')` and `Switch(value: hideCompleted, onChanged: ...)`.
   - Show `Text('Completed: $doneCount / ${habits.length}')`.
   - Filter `visible = hideCompleted ? habits.where((h) => !h.completedToday).toList() : habits;` and render either `Text('No habits to show')` when empty or `Expanded(child: ListView.builder(...))` returning `HabitTile`s.
=== hint
Call `habit.toggle()` inside `setState(() => habit.toggle())`, and pass `() => setState(() => habits.removeWhere((x) => x.id == habit.id))` to `onDelete`.
=== starter
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/habit.dart';
import 'widgets/habit_tile.dart';

void main() {
  runApp(HabitTrackerApp());
}

class HabitTrackerApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(home: HabitHomePage());
  }
}

class HabitHomePage extends StatefulWidget {
  @override
  State<HabitHomePage> createState() => _HabitHomePageState();
}

class _HabitHomePageState extends State<HabitHomePage> {
  final _controller = TextEditingController();
  List<Habit> habits = [
    Habit(id: 1, title: 'Drink Water', streak: 3),
    Habit(id: 2, title: 'Read 10 Pages', streak: 5),
  ];
  int nextId = 3;
  bool hideCompleted = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Habit Tracker')),
      // Build add form, Hide Completed Switch, progress Text, and HabitTile list
      body: SizedBox(),
    );
  }
}

==> lib/models/habit.dart <==
class Habit {
  final int id;
  final String title;
  int streak;
  bool completedToday;

  Habit({
    required this.id,
    required this.title,
    this.streak = 0,
    this.completedToday = false,
  });

  void toggle() {
    // Flip completedToday and update streak cleanly
  }
}

==> lib/widgets/habit_tile.dart <==
import 'package:flutter/material.dart';
import '../models/habit.dart';

class HabitTile extends StatelessWidget {
  final Habit habit;
  final VoidCallback onToggle;
  final VoidCallback onDelete;

  const HabitTile({
    super.key,
    required this.habit,
    required this.onToggle,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      // Render Checkbox, Expanded title, streak Chip, and delete IconButton
      child: SizedBox(),
    );
  }
}
=== solution
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'models/habit.dart';
import 'widgets/habit_tile.dart';

void main() {
  runApp(HabitTrackerApp());
}

class HabitTrackerApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return MaterialApp(home: HabitHomePage());
  }
}

class HabitHomePage extends StatefulWidget {
  @override
  State<HabitHomePage> createState() => _HabitHomePageState();
}

class _HabitHomePageState extends State<HabitHomePage> {
  final _controller = TextEditingController();
  List<Habit> habits = [
    Habit(id: 1, title: 'Drink Water', streak: 3),
    Habit(id: 2, title: 'Read 10 Pages', streak: 5),
  ];
  int nextId = 3;
  bool hideCompleted = false;

  @override
  Widget build(BuildContext context) {
    final doneCount = habits.where((h) => h.completedToday).length;
    final visible = hideCompleted
        ? habits.where((h) => !h.completedToday).toList()
        : habits;

    return Scaffold(
      appBar: AppBar(title: Text('Habit Tracker')),
      body: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _controller,
                  decoration: InputDecoration(hintText: 'New habit'),
                ),
              ),
              ElevatedButton(
                onPressed: () {
                  final title = _controller.text.trim();
                  if (title.isEmpty) return;
                  setState(() {
                    habits.add(Habit(id: nextId++, title: title));
                    _controller.clear();
                  });
                },
                child: Text('Add Habit'),
              ),
            ],
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Completed: $doneCount / ${habits.length}'),
              Row(
                children: [
                  Text('Hide Completed'),
                  Switch(
                    value: hideCompleted,
                    onChanged: (v) => setState(() => hideCompleted = v),
                  ),
                ],
              ),
            ],
          ),
          if (visible.isEmpty)
            Text('No habits to show')
          else
            Expanded(
              child: ListView.builder(
                itemCount: visible.length,
                itemBuilder: (context, index) {
                  final habit = visible[index];
                  return HabitTile(
                    habit: habit,
                    onToggle: () => setState(() => habit.toggle()),
                    onDelete: () => setState(() {
                      habits.removeWhere((h) => h.id == habit.id);
                    }),
                  );
                },
              ),
            ),
        ],
      ),
    );
  }
}

==> lib/models/habit.dart <==
class Habit {
  final int id;
  final String title;
  int streak;
  bool completedToday;

  Habit({
    required this.id,
    required this.title,
    this.streak = 0,
    this.completedToday = false,
  });

  void toggle() {
    completedToday = !completedToday;
    if (completedToday) {
      streak++;
    } else if (streak > 0) {
      streak--;
    }
  }
}

==> lib/widgets/habit_tile.dart <==
import 'package:flutter/material.dart';
import '../models/habit.dart';

class HabitTile extends StatelessWidget {
  final Habit habit;
  final VoidCallback onToggle;
  final VoidCallback onDelete;

  const HabitTile({
    super.key,
    required this.habit,
    required this.onToggle,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        children: [
          Checkbox(
            value: habit.completedToday,
            onChanged: (_) => onToggle(),
          ),
          Expanded(child: Text(habit.title)),
          Chip(label: Text('${habit.streak}d')),
          IconButton(
            icon: Icon(Icons.delete),
            onPressed: onDelete,
          ),
        ],
      ),
    );
  }
}
=== tests
expr | Seeds 2 habits and shows Completed: 0 / 2 | $text().includes("Completed: 0 / 2") && $text().includes("Drink Water") && $text().includes("3d") && $text().includes("Read 10 Pages") && $text().includes("5d")
expr | Adding a habit updates count and clears input | (await $type("New habit", "Meditate"), await $click("Add Habit"), $text().includes("Completed: 0 / 3") && $text().includes("Meditate") && $text().includes("0d") && $el("input").value === "")
expr | Toggling Checkbox increments streak and Completed count, and Hide Completed hides it | (await $click("[data-widget='Checkbox']"), $text().includes("Completed: 1 / 2") && $text().includes("4d")) && (await $click("[data-widget='Switch']"), !$text().includes("Drink Water") && $text().includes("Read 10 Pages"))
expr | Deleting a habit removes it from the list | (await $click("[data-widget='IconButton']"), !$text().includes("Drink Water") && $text().includes("Completed: 0 / 1"))
code | Defines Habit model and HabitTile widget | /class\s+Habit\b[\s\S]*class\s+HabitTile\s+extends\s+StatelessWidget/
