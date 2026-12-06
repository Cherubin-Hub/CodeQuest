---
title: Final Challenge: Interactive Todo List
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `StatefulWidget`, a data model class, `TextEditingController`, `Checkbox`, `IconButton`, and `ListView.builder` into an **Interactive Todo List**.
=== task
Build `TodoAppPage` (`StatefulWidget`) using a `TodoItem` class (`id`, `title`, `done` defaulting to `false`):
1. Seed `List<TodoItem> todos = [TodoItem(id: 1, title: 'Learn Flutter')];` and track `int nextId = 2;`.
2. Render `TextField(controller: _controller, decoration: InputDecoration(hintText: 'New task'))` and an `ElevatedButton` labeled `Text('Add')` that adds a new `TodoItem` (when trimmed text is non-empty) and clears `_controller`.
3. Display `Text('Remaining: $remaining')` where `remaining` counts items with `!t.done`.
4. If `todos.isEmpty`, show `Text('All caught up!')`; else render `Expanded(child: ListView.builder(...))` where each item renders a `Card` containing a `Row`:
   - `Checkbox(value: item.done, onChanged: (val) => setState(() => item.done = val ?? false))`
   - `Expanded(child: Text(item.title))`
   - `IconButton(icon: Icon(Icons.delete), onPressed: () => setState(() => todos.removeWhere((t) => t.id == item.id)))`
=== hint
Compute `final remaining = todos.where((t) => !t.done).length;` at the start of `build()`.
=== starter
import 'package:flutter/material.dart';

class TodoItem {
  final int id;
  final String title;
  bool done;

  TodoItem({required this.id, required this.title, this.done = false});
}

void main() {
  runApp(MaterialApp(home: TodoAppPage()));
}

class TodoAppPage extends StatefulWidget {
  @override
  State<TodoAppPage> createState() => _TodoAppPageState();
}

class _TodoAppPageState extends State<TodoAppPage> {
  final _controller = TextEditingController();
  List<TodoItem> todos = [TodoItem(id: 1, title: 'Learn Flutter')];
  int nextId = 2;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Todo List')),
      // Build TextField + Add button, Remaining counter, and ListView.builder
      body: SizedBox(),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

class TodoItem {
  final int id;
  final String title;
  bool done;

  TodoItem({required this.id, required this.title, this.done = false});
}

void main() {
  runApp(MaterialApp(home: TodoAppPage()));
}

class TodoAppPage extends StatefulWidget {
  @override
  State<TodoAppPage> createState() => _TodoAppPageState();
}

class _TodoAppPageState extends State<TodoAppPage> {
  final _controller = TextEditingController();
  List<TodoItem> todos = [TodoItem(id: 1, title: 'Learn Flutter')];
  int nextId = 2;

  @override
  Widget build(BuildContext context) {
    final remaining = todos.where((t) => !t.done).length;
    return Scaffold(
      appBar: AppBar(title: Text('Todo List')),
      body: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _controller,
                  decoration: InputDecoration(hintText: 'New task'),
                ),
              ),
              ElevatedButton(
                onPressed: () {
                  final text = _controller.text.trim();
                  if (text.isEmpty) return;
                  setState(() {
                    todos.add(TodoItem(id: nextId++, title: text));
                    _controller.clear();
                  });
                },
                child: Text('Add'),
              ),
            ],
          ),
          Text('Remaining: $remaining'),
          if (todos.isEmpty)
            Text('All caught up!')
          else
            Expanded(
              child: ListView.builder(
                itemCount: todos.length,
                itemBuilder: (context, index) {
                  final item = todos[index];
                  return Card(
                    child: Row(
                      children: [
                        Checkbox(
                          value: item.done,
                          onChanged: (val) => setState(() => item.done = val ?? false),
                        ),
                        Expanded(child: Text(item.title)),
                        IconButton(
                          icon: Icon(Icons.delete),
                          onPressed: () => setState(() {
                            todos.removeWhere((t) => t.id == item.id);
                          }),
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with 1 remaining task Learn Flutter | $text().includes("Remaining: 1") && $text().includes("Learn Flutter")
expr | Adding a task increases Remaining and clears input | (await $type("New task", "Ship app"), await $click("Add"), $text().includes("Remaining: 2") && $text().includes("Ship app") && $el("input").value === "")
expr | Checking Checkbox reduces Remaining and deleting shows empty state | (await $click("[data-widget='Checkbox']"), $text().includes("Remaining: 0")) && (await $click("[data-widget='IconButton']"), $text().includes("All caught up!"))
code | Uses TextEditingController, Checkbox, and ListView.builder | /TextEditingController[\s\S]*ListView\.builder[\s\S]*Checkbox/
