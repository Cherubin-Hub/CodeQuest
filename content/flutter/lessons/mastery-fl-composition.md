---
title: Challenge: Interactive Tag Picker
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine `StatefulWidget`, custom child props, `VoidCallback` state lifting, `Wrap`, and conditional rendering into an **Interactive Tag Picker**.
=== task
Build `TagPickerPage` (`StatefulWidget`) and `TagButton` (`StatelessWidget`):
1. `TagButton` accepts `required this.label` (`String`), `required this.selected` (`bool`), and `required this.onTap` (`VoidCallback`).
   - When `selected` is `true`, render an `ElevatedButton(onPressed: onTap, child: Text('$label ✓'))`.
   - When `selected` is `false`, render an `OutlinedButton(onPressed: onTap, child: Text(label))`.
2. `TagPickerPage` holds `final allTags = ['Flutter', 'Dart', 'Async', 'Routes'];` and `List<String> chosen = [];`.
   - Show `Text('Picked: ${chosen.length}')`
   - Render a `Wrap(spacing: 8, children: [for (final t in allTags) TagButton(...)])` that adds or removes `t` in `chosen` inside `setState`
   - If `chosen.isEmpty`, show `Text('Select at least one topic')`; else show `Wrap(spacing: 6, children: [for (final t in chosen) Chip(label: Text(t))])`
=== hint
In `onTap`, check `if (chosen.contains(t)) chosen.remove(t); else chosen.add(t);` inside `setState(() { ... })`.
=== starter
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: TagPickerPage()));
}

class TagPickerPage extends StatefulWidget {
  @override
  State<TagPickerPage> createState() => _TagPickerPageState();
}

class _TagPickerPageState extends State<TagPickerPage> {
  final allTags = ['Flutter', 'Dart', 'Async', 'Routes'];
  List<String> chosen = [];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Topics')),
      body: Column(
        children: [
          Text('Picked: ${chosen.length}'),
          // Add Wrap of TagButtons and conditional Chip summary
        ],
      ),
    );
  }
}

// Define TagButton extends StatelessWidget here
=== solution
import 'package:flutter/material.dart';

void main() {
  runApp(MaterialApp(home: TagPickerPage()));
}

class TagPickerPage extends StatefulWidget {
  @override
  State<TagPickerPage> createState() => _TagPickerPageState();
}

class _TagPickerPageState extends State<TagPickerPage> {
  final allTags = ['Flutter', 'Dart', 'Async', 'Routes'];
  List<String> chosen = [];

  void toggleTag(String tag) {
    setState(() {
      if (chosen.contains(tag)) {
        chosen.remove(tag);
      } else {
        chosen.add(tag);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Topics')),
      body: Column(
        children: [
          Text('Picked: ${chosen.length}'),
          Wrap(
            spacing: 8,
            children: allTags.map((t) => TagButton(
              label: t,
              selected: chosen.contains(t),
              onTap: () => toggleTag(t),
            )).toList(),
          ),
          if (chosen.isEmpty)
            Text('Select at least one topic')
          else
            Wrap(
              spacing: 6,
              children: [
                for (final t in chosen) Chip(label: Text(t)),
              ],
            ),
        ],
      ),
    );
  }
}

class TagButton extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const TagButton({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    if (selected) {
      return ElevatedButton(onPressed: onTap, child: Text('$label ✓'));
    }
    return OutlinedButton(onPressed: onTap, child: Text(label));
  }
}
=== tests
expr | Starts with Picked: 0 and prompt message | $text().includes("Picked: 0") && $text().includes("Select at least one topic")
expr | Selecting Flutter and Dart updates count, buttons, and chips | (await $click("Flutter"), await $click("Dart"), $text().includes("Picked: 2") && $text().includes("Flutter ✓") && $text().includes("Dart ✓") && !$text().includes("Select at least one topic"))
expr | Clicking selected Flutter again deselects it | (await $click("Flutter"), await $click("Flutter ✓"), $text().includes("Picked: 0") && $text().includes("Select at least one topic"))
code | Defines TagButton StatelessWidget with VoidCallback | /class\s+TagButton\s+extends\s+StatelessWidget[\s\S]*VoidCallback/
