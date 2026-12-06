---
title: Reading State & Callback Wiring
kind: theory_practice
xp: 10
---
=== theory
Larger Flutter apps separate initial data repositories, row widgets, and stateful screens:
- `lib/data/notes_repo.dart` provides initial `NoteItem` records
- `lib/widgets/note_tile.dart` renders a `NoteItem` and exposes `onDelete` (`VoidCallback`)
- `lib/main.dart` owns the mutable `notes` list inside `State<NotesHome>`
=== task
Read all three files. Right now `NoteTile`'s delete button does nothing because `onDelete` in `lib/main.dart` has an empty body.

Update `lib/main.dart` so tapping a note's delete button removes that note by `id` inside `setState` (`notes.removeWhere((n) => n.id == id)`), and render `'Notes: ${notes.length}'` above the list.
=== hint
Pass `onDelete: () => removeNote(note.id)` to `NoteTile`, where `removeNote(int id)` calls `setState(() => notes.removeWhere((n) => n.id == id))`.
=== starter
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'data/notes_repo.dart';
import 'widgets/note_tile.dart';

void main() {
  runApp(MaterialApp(home: NotesHome()));
}

class NotesHome extends StatefulWidget {
  @override
  State<NotesHome> createState() => _NotesHomeState();
}

class _NotesHomeState extends State<NotesHome> {
  List<NoteItem> notes = NotesRepo.seed();

  void removeNote(int id) {
    // Remove note with matching id inside setState
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Notes')),
      body: Column(
        children: [
          Text('Notes: ${notes.length}'),
          Expanded(
            child: ListView.builder(
              itemCount: notes.length,
              itemBuilder: (context, index) {
                final note = notes[index];
                return NoteTile(
                  note: note,
                  onDelete: () => removeNote(note.id),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

==> lib/data/notes_repo.dart <==
class NoteItem {
  final int id;
  final String text;
  const NoteItem({required this.id, required this.text});
}

class NotesRepo {
  static List<NoteItem> seed() => [
    NoteItem(id: 1, text: 'Review Dart streams'),
    NoteItem(id: 2, text: 'Practice ListView.builder'),
  ];
}

==> lib/widgets/note_tile.dart <==
import 'package:flutter/material.dart';
import '../data/notes_repo.dart';

class NoteTile extends StatelessWidget {
  final NoteItem note;
  final VoidCallback onDelete;

  const NoteTile({super.key, required this.note, required this.onDelete});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Padding(
            padding: EdgeInsets.all(10),
            child: Text(note.text),
          ),
          IconButton(icon: Icon(Icons.delete), onPressed: onDelete),
        ],
      ),
    );
  }
}
=== solution
==> lib/main.dart <==
import 'package:flutter/material.dart';
import 'data/notes_repo.dart';
import 'widgets/note_tile.dart';

void main() {
  runApp(MaterialApp(home: NotesHome()));
}

class NotesHome extends StatefulWidget {
  @override
  State<NotesHome> createState() => _NotesHomeState();
}

class _NotesHomeState extends State<NotesHome> {
  List<NoteItem> notes = NotesRepo.seed();

  void removeNote(int id) {
    setState(() {
      notes.removeWhere((n) => n.id == id);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Notes')),
      body: Column(
        children: [
          Text('Notes: ${notes.length}'),
          Expanded(
            child: ListView.builder(
              itemCount: notes.length,
              itemBuilder: (context, index) {
                final note = notes[index];
                return NoteTile(
                  note: note,
                  onDelete: () => removeNote(note.id),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

==> lib/data/notes_repo.dart <==
class NoteItem {
  final int id;
  final String text;
  const NoteItem({required this.id, required this.text});
}

class NotesRepo {
  static List<NoteItem> seed() => [
    NoteItem(id: 1, text: 'Review Dart streams'),
    NoteItem(id: 2, text: 'Practice ListView.builder'),
  ];
}

==> lib/widgets/note_tile.dart <==
import 'package:flutter/material.dart';
import '../data/notes_repo.dart';

class NoteTile extends StatelessWidget {
  final NoteItem note;
  final VoidCallback onDelete;

  const NoteTile({super.key, required this.note, required this.onDelete});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Padding(
            padding: EdgeInsets.all(10),
            child: Text(note.text),
          ),
          IconButton(icon: Icon(Icons.delete), onPressed: onDelete),
        ],
      ),
    );
  }
}
=== tests
expr | Starts with Notes: 2 | $text().includes("Notes: 2") && $text().includes("Review Dart streams")
expr | Deleting first note leaves 1 note | (await $click("[data-widget='IconButton']"), $text().includes("Notes: 1") && !$text().includes("Review Dart streams") && $text().includes("Practice ListView.builder"))
code | Calls setState and removeWhere | /setState\s*\([\s\S]*removeWhere/
