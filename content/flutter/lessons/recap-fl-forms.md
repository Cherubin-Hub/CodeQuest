---
title: Recap: Validated Quick Notes
kind: mastery
xp: 20
gems: 4
---
=== theory
Combine `TextEditingController`, `TextField`, validation with conditional error messages, and `ListView.builder` into a **Validated Quick Notes** screen.
=== task
Build `NotesPage` (`StatefulWidget`) with:
- `final _controller = TextEditingController();`
- `List<String> notes = [];`
- `String? errorText;`

Inside `Scaffold`:
1. `appBar: AppBar(title: Text('Quick Notes'))`
2. `body`: `Column` with:
   - `TextField(controller: _controller, decoration: InputDecoration(hintText: 'Write a note'))`
   - `ElevatedButton` labeled `Text('Save Note')`:
     - If `_controller.text.trim().isEmpty`, set `errorText = 'Note cannot be empty'` inside `setState`
     - Else add the trimmed text to `notes`, set `errorText = null`, and call `_controller.clear()` inside `setState`
   - If `errorText != null`, show `Text(errorText!, style: TextStyle(color: Colors.red))`
   - If `notes.isEmpty`, show `Text('No notes saved')`, else render `Expanded(child: ListView.builder(itemCount: notes.length, itemBuilder: (context, index) => Card(child: ListTile(title: Text(notes[index])))))`
=== hint
Use `errorText` as a nullable `String?` and check `if (text.isEmpty)` before appending to `notes`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: NotesPage()));
}

class NotesPage extends StatefulWidget {
  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  final _controller = TextEditingController();
  List<String> notes = [];
  String? errorText;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Quick Notes')),
      body: Column(
        children: [
          // Add TextField, Save Note button, conditional errorText, and notes list
        ],
      ),
    );
  }
}
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: NotesPage()));
}

class NotesPage extends StatefulWidget {
  @override
  State<NotesPage> createState() => _NotesPageState();
}

class _NotesPageState extends State<NotesPage> {
  final _controller = TextEditingController();
  List<String> notes = [];
  String? errorText;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Quick Notes')),
      body: Column(
        children: [
          TextField(
            controller: _controller,
            decoration: InputDecoration(hintText: 'Write a note'),
          ),
          ElevatedButton(
            onPressed: () {
              final text = _controller.text.trim();
              setState(() {
                if (text.isEmpty) {
                  errorText = 'Note cannot be empty';
                } else {
                  notes.add(text);
                  errorText = null;
                  _controller.clear();
                }
              });
            },
            child: Text('Save Note'),
          ),
          if (errorText != null)
            Text(errorText!, style: TextStyle(color: Colors.red)),
          if (notes.isEmpty)
            Text('No notes saved')
          else
            Expanded(
              child: ListView.builder(
                itemCount: notes.length,
                itemBuilder: (context, index) {
                  return Card(
                    child: ListTile(title: Text(notes[index])),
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
expr | Starts empty with No notes saved | $text().includes("No notes saved")
expr | Saving blank note shows validation error | (await $click("Save Note"), $text().includes("Note cannot be empty"))
expr | Saving valid note clears error and adds to ListView | (await $type("Write a note", "Buy coffee"), await $click("Save Note"), !$text().includes("Note cannot be empty") && $text().includes("Buy coffee") && $el("input").value === "")
code | Uses TextEditingController and ListView.builder | /TextEditingController[\s\S]*ListView\.builder/
